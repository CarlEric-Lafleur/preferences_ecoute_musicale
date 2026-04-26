import {
  DISSOCIATION_VERTICAL_GAP,
  GROUP_VERTICAL_GAP,
  POINT_DIAMETER,
  POINT_GAP,
  POINT_ID_PREFIX,
  SCROLL_SCENE_DEFAULT_GROUP_COLOR,
} from "@/domain/constants";
import { AggregationPresetEnum, SceneTypeEnum, SortCriterionEnum } from "@/domain/enums";
import {
  DissociatedCategoryTotalAnnotationInterface,
  DissociatedSegmentAnnotationInterface,
  GroupBucketInterface,
  LegendItemInterface,
  ListenerRecordInterface,
  PointNodeInterface,
  VisualizationStateInterface,
} from "@/domain/interfaces";
import {
  allocateCellPointCounts,
  buildComparatorBuckets,
  buildComparatorRows,
  resolveStackHeight,
} from "@/services/scroll-scene/comparator-layout";
import {
  resolveCriterionLabel,
  resolveOrderedComparatorLabels,
} from "@/services/scroll-scene/criterion-labels";
import {
  BucketSegmentInterface,
  CellCountInterface,
  ComparatorBucketInterface,
  ComparatorRowInterface,
} from "@/services/scroll-scene/types";

const DISSOCIATED_TOTAL_LABEL_SPACE = 0;

export const buildBivariateVisualization = (
  sceneType: SceneTypeEnum,
  baseCriterion: SortCriterionEnum,
  comparatorCriterion: SortCriterionEnum,
  aggregationPreset: AggregationPresetEnum,
  legendItems: LegendItemInterface[],
  records: ListenerRecordInterface[],
  totalPoints: number,
  maxCanvasWidth: number,
): VisualizationStateInterface => {
  const comparatorCounts = new Map<string, number>();
  const cellRows = new Map<string, number>();

  records.forEach((record: ListenerRecordInterface): void => {
    const comparatorLabel = resolveCriterionLabel(record, comparatorCriterion);
    const baseLabel = resolveCriterionLabel(record, baseCriterion);

    const cellKey = `${comparatorLabel}::${baseLabel}`;

    comparatorCounts.set(
      comparatorLabel,
      (comparatorCounts.get(comparatorLabel) ?? 0) + 1,
    );
    cellRows.set(cellKey, (cellRows.get(cellKey) ?? 0) + 1);
  });

  const orderedComparatorLabels = resolveOrderedComparatorLabels(
    comparatorCounts,
    comparatorCriterion,
  );

  const cellCountRows: CellCountInterface[] = [];

  orderedComparatorLabels.forEach((comparatorLabel: string): void => {
    legendItems.forEach((legendItem: LegendItemInterface): void => {
      const cellKey = `${comparatorLabel}::${legendItem.label}`;
      cellCountRows.push({
        comparatorLabel,
        baseLabel: legendItem.label,
        rowCount: cellRows.get(cellKey) ?? 0,
        pointCount: 0,
      });
    });
  });

  const allocatedCellPointCounts = allocateCellPointCounts(
    cellCountRows,
    records.length,
    totalPoints,
  );

  const buckets = buildComparatorBuckets(
    allocatedCellPointCounts,
    orderedComparatorLabels,
    legendItems,
  );

  const rows = buildComparatorRows(buckets);
  const canvasWidth = Math.ceil(
    Math.max(
      maxCanvasWidth,
      ...rows.map((row: ComparatorRowInterface): number => row.width),
      0,
    ),
  );

  const spacing = POINT_DIAMETER + POINT_GAP;
  const points: PointNodeInterface[] = [];
  const groups: GroupBucketInterface[] = [];
  const dissociatedSegments: DissociatedSegmentAnnotationInterface[] = [];
  const dissociatedCategoryTotals: DissociatedCategoryTotalAnnotationInterface[] =
    sceneType === SceneTypeEnum.Dissociated
      ? legendItems
          .map((legendItem: LegendItemInterface): DissociatedCategoryTotalAnnotationInterface => {
            const rowCount = allocatedCellPointCounts.reduce(
              (sum: number, item: CellCountInterface): number => {
                if (item.baseLabel !== legendItem.label) {
                  return sum;
                }

                return sum + item.rowCount;
              },
              0,
            );
            const pointCount = allocatedCellPointCounts.reduce(
              (sum: number, item: CellCountInterface): number => {
                if (item.baseLabel !== legendItem.label) {
                  return sum;
                }

                return sum + item.pointCount;
              },
              0,
            );

            return {
              key: legendItem.key,
              categoryKey: legendItem.key,
              categoryLabel: legendItem.label,
              color: legendItem.color,
              rowCount,
              pointCount,
              x: canvasWidth / 2,
              y: DISSOCIATED_TOTAL_LABEL_SPACE / 2,
            };
          })
          .filter(
            (annotation: DissociatedCategoryTotalAnnotationInterface): boolean =>
              annotation.rowCount > 0,
          )
      : [];

  const segmentStartIds = new Map<string, number>();
  const segmentCounters = new Map<string, number>();
  let canonicalOffset = 0;
  legendItems.forEach((legendItem: LegendItemInterface): void => {
    const total = allocatedCellPointCounts
      .filter((cell: CellCountInterface): boolean => cell.baseLabel === legendItem.label)
      .reduce((sum: number, cell: CellCountInterface): number => sum + cell.pointCount, 0);
    segmentStartIds.set(legendItem.label, canonicalOffset);
    segmentCounters.set(legendItem.label, 0);
    canonicalOffset += total;
  });

  let currentY = sceneType === SceneTypeEnum.Dissociated ? DISSOCIATED_TOTAL_LABEL_SPACE : 0;

  rows.forEach((row: ComparatorRowInterface): void => {
    const rowHeight =
      sceneType === SceneTypeEnum.Dissociated
        ? row.dissociatedHeight
        : row.comparativeHeight;

    const totalBucketWidth = row.buckets.reduce(
      (sum: number, bucket: ComparatorBucketInterface): number => sum + bucket.width,
      0,
    );
    const uniformGap =
      row.buckets.length > 0
        ? Math.max(0, canvasWidth - totalBucketWidth) / (row.buckets.length + 1)
        : 0;

    let currentX = uniformGap;

    row.buckets.forEach((bucket: ComparatorBucketInterface): void => {
      const groupPlacement: GroupBucketInterface = {
        key: bucket.label,
        label: bucket.label,
        rowCount: bucket.segments.reduce((sum: number, segment: BucketSegmentInterface): number => sum + segment.rowCount, 0),
        pointCount: bucket.totalPointCount,
        color: legendItems[0]?.color ?? SCROLL_SCENE_DEFAULT_GROUP_COLOR,
        order: groups.length,
        x: currentX,
        y: currentY,
        width: bucket.width,
        height: rowHeight,
        columnCount: bucket.columnCount,
      };

      groups.push(groupPlacement);

      const xOffset = (bucket.width - bucket.contentWidth) / 2;

      if (sceneType === SceneTypeEnum.Comparative) {
        let segmentOffset = 0;

        bucket.segments.forEach((segment: BucketSegmentInterface): void => {
          for (let localIndex = 0; localIndex < segment.pointCount; localIndex += 1) {
            const absoluteIndex = segmentOffset + localIndex;
            const columnIndex = absoluteIndex % bucket.columnCount;
            const rowIndex = Math.floor(absoluteIndex / bucket.columnCount);

            const compStartId = segmentStartIds.get(segment.label) ?? 0;
            const compCounter = segmentCounters.get(segment.label) ?? 0;
            segmentCounters.set(segment.label, compCounter + 1);
            points.push({
              id: `${POINT_ID_PREFIX}_${compStartId + compCounter}`,
              groupKey: bucket.label,
              groupLabel: bucket.label,
              categoryKey: segment.key,
              categoryLabel: segment.label,
              color: segment.color,
              x: groupPlacement.x + xOffset + columnIndex * spacing,
              y: groupPlacement.y + groupPlacement.height - POINT_DIAMETER - rowIndex * spacing,
              diameter: POINT_DIAMETER,
            });
          }

          segmentOffset += segment.pointCount;
        });
      } else {
        let segmentOffset = 0;
        bucket.segments.forEach((segment: BucketSegmentInterface, segmentIndex: number): void => {
          if (segment.pointCount === 0) {
            return;
          }

          const baseRowIndex =
            row.dissociatedMaxBaseRowIndices[segmentIndex] ??
            Math.floor(segmentOffset / bucket.columnCount);
          const gapShift =
            (bucket.segments.length - 1 - segmentIndex) * DISSOCIATION_VERTICAL_GAP;
          const segmentHeight = resolveStackHeight(segment.pointCount, bucket.columnCount);
          const yBottomPoint =
            groupPlacement.y +
            row.comparativeHeight -
            POINT_DIAMETER -
            baseRowIndex * spacing +
            gapShift;
          const segmentTop = yBottomPoint + POINT_DIAMETER - segmentHeight;

          dissociatedSegments.push({
            key: `${bucket.label}::${segment.key}`,
            groupKey: bucket.label,
            groupLabel: bucket.label,
            categoryKey: segment.key,
            categoryLabel: segment.label,
            color: segment.color,
            rowCount: segment.rowCount,
            pointCount: segment.pointCount,
            x: groupPlacement.x + xOffset,
            y: segmentTop,
            width: bucket.contentWidth,
            height: segmentHeight,
          });
          for (let localIndex = 0; localIndex < segment.pointCount; localIndex += 1) {
            const columnIndex = localIndex % bucket.columnCount;
            const localRowIndex = Math.floor(localIndex / bucket.columnCount);

            const dissStartId = segmentStartIds.get(segment.label) ?? 0;
            const dissCounter = segmentCounters.get(segment.label) ?? 0;
            segmentCounters.set(segment.label, dissCounter + 1);
            points.push({
              id: `${POINT_ID_PREFIX}_${dissStartId + dissCounter}`,
              groupKey: bucket.label,
              groupLabel: bucket.label,
              categoryKey: segment.key,
              categoryLabel: segment.label,
              color: segment.color,
              x: groupPlacement.x + xOffset + columnIndex * spacing,
              y: yBottomPoint - localRowIndex * spacing,
              diameter: POINT_DIAMETER,
            });
          }
          segmentOffset += segment.pointCount;
        });
      }

      currentX += bucket.width + uniformGap;
    });

    currentY += rowHeight + GROUP_VERTICAL_GAP;
  });

  const canvasHeight = Math.max(0, currentY - GROUP_VERTICAL_GAP);

  return {
    selectedSortCriterion: comparatorCriterion,
    selectedAggregationPreset: aggregationPreset,
    totalRows: records.length,
    totalPoints,
    groups,
    points,
    dissociatedSegments:
      sceneType === SceneTypeEnum.Dissociated ? dissociatedSegments : undefined,
    dissociatedCategoryTotals:
      sceneType === SceneTypeEnum.Dissociated ? dissociatedCategoryTotals : undefined,
    canvasWidth,
    canvasHeight: Math.ceil(canvasHeight),
  };
};
