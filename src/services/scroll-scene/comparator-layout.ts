import {
  COMPARATIVE_BUCKET_COLUMN_COUNT,
  COMPARATIVE_BUCKET_GAP,
  DISSOCIATION_VERTICAL_GAP,
  GROUP_MIN_WIDTH,
  POINT_DIAMETER,
  POINT_GAP,
} from "@/domain/constants";
import { LegendItemInterface } from "@/domain/interfaces";
import {
  BucketSegmentInterface,
  CellCountInterface,
  ComparatorBucketInterface,
  ComparatorRowInterface,
} from "@/services/scroll-scene/types";

export const allocateCellPointCounts = (
  rows: CellCountInterface[],
  totalRows: number,
  totalPoints: number,
): CellCountInterface[] => {
  const allocation = rows.map(
    (row: CellCountInterface): {
      row: CellCountInterface;
      basePointCount: number;
      fraction: number;
    } => {
      const rawPointCount = (row.rowCount / totalRows) * totalPoints;
      const basePointCount = Math.floor(rawPointCount);

      return {
        row,
        basePointCount,
        fraction: rawPointCount - basePointCount,
      };
    },
  );

  const baseAssigned = allocation.reduce(
    (sum: number, item): number => sum + item.basePointCount,
    0,
  );

  const remaining = totalPoints - baseAssigned;

  const sortedIndexes = allocation
    .map((_, index: number): number => index)
    .sort((leftIndex: number, rightIndex: number): number => {
      const left = allocation[leftIndex];
      const right = allocation[rightIndex];

      if (left.fraction !== right.fraction) {
        return right.fraction - left.fraction;
      }

      if (left.row.rowCount !== right.row.rowCount) {
        return right.row.rowCount - left.row.rowCount;
      }

      const labelComparison = left.row.comparatorLabel.localeCompare(
        right.row.comparatorLabel,
      );

      if (labelComparison !== 0) {
        return labelComparison;
      }

      return left.row.baseLabel.localeCompare(right.row.baseLabel);
    });

  const pointCounts = allocation.map(
    (item): CellCountInterface => {
      return {
        comparatorLabel: item.row.comparatorLabel,
        baseLabel: item.row.baseLabel,
        rowCount: item.row.rowCount,
        pointCount: item.basePointCount,
      };
    },
  );

  for (let index = 0; index < remaining; index += 1) {
    const allocationIndex = sortedIndexes[index];
    pointCounts[allocationIndex].pointCount += 1;
  }

  return pointCounts;
};

export const resolveStackHeight = (pointCount: number, columnCount: number): number => {
  if (pointCount === 0) {
    return 0;
  }

  const spacing = POINT_DIAMETER + POINT_GAP;
  const rows = Math.ceil(pointCount / columnCount);
  return rows * spacing - POINT_GAP;
};

export const buildComparatorBuckets = (
  cellPointCounts: CellCountInterface[],
  orderedComparatorLabels: string[],
  legendItems: LegendItemInterface[],
): ComparatorBucketInterface[] => {
  const columnCount = COMPARATIVE_BUCKET_COLUMN_COUNT;
  const spacing = POINT_DIAMETER + POINT_GAP;
  const contentWidth = columnCount * spacing - POINT_GAP;
  const width = Math.max(contentWidth, GROUP_MIN_WIDTH);

  return orderedComparatorLabels.map(
    (comparatorLabel: string): ComparatorBucketInterface => {
      const segments = legendItems.map(
        (legendItem: LegendItemInterface): BucketSegmentInterface => {
          const cell = cellPointCounts.find(
            (candidate: CellCountInterface): boolean => {
              return (
                candidate.comparatorLabel === comparatorLabel &&
                candidate.baseLabel === legendItem.label
              );
            },
          );

          return {
            key: legendItem.key,
            label: legendItem.label,
            color: legendItem.color,
            rowCount: cell ? cell.rowCount : 0,
            pointCount: cell ? cell.pointCount : 0,
          };
        },
      );

      const totalPointCount = segments.reduce(
        (sum: number, segment: BucketSegmentInterface): number => {
          return sum + segment.pointCount;
        },
        0,
      );

      const nonZeroSegmentHeights = segments
        .map((segment: BucketSegmentInterface): number => {
          return resolveStackHeight(segment.pointCount, columnCount);
        })
        .filter((height: number): boolean => height > 0);

      const dissociatedHeight = nonZeroSegmentHeights.reduce(
        (sum: number, height: number, index: number): number => {
          if (index === 0) {
            return sum + height;
          }

          return sum + height + DISSOCIATION_VERTICAL_GAP;
        },
        0,
      );

      return {
        label: comparatorLabel,
        segments,
        totalPointCount,
        width,
        contentWidth,
        columnCount,
        comparativeHeight: resolveStackHeight(totalPointCount, columnCount),
        dissociatedHeight,
      };
    },
  );
};

export const buildComparatorRows = (
  buckets: ComparatorBucketInterface[],
): ComparatorRowInterface[] => {
  const buildDissociatedBands = (
    rowBuckets: ComparatorBucketInterface[],
  ): { totalHeight: number; maxBaseRowIndices: number[] } => {
    const numSegments = rowBuckets[0]?.segments.length ?? 0;
    const columnCount = rowBuckets[0]?.columnCount ?? 1;
    const comparativeMaxHeight = Math.max(
      ...rowBuckets.map((bucket: ComparatorBucketInterface): number => bucket.comparativeHeight),
      0,
    );
    const totalHeight =
      comparativeMaxHeight + Math.max(0, numSegments - 1) * DISSOCIATION_VERTICAL_GAP;

    const maxBaseRowIndices = Array.from(
      { length: numSegments },
      (_, segIdx: number): number => {
        return Math.max(
          ...rowBuckets.map((bucket: ComparatorBucketInterface): number => {
            const prevPoints = bucket.segments
              .slice(0, segIdx)
              .reduce(
                (sum: number, segment: BucketSegmentInterface): number => {
                  return sum + segment.pointCount;
                },
                0,
              );
            return Math.floor(prevPoints / columnCount);
          }),
          0,
        );
      },
    );

    return { totalHeight, maxBaseRowIndices };
  };

  const buildRow = (rowBuckets: ComparatorBucketInterface[]): ComparatorRowInterface => {
    const width = rowBuckets.reduce(
      (sum: number, bucket: ComparatorBucketInterface, index: number): number => {
        if (index === 0) {
          return bucket.width;
        }

        return sum + COMPARATIVE_BUCKET_GAP + bucket.width;
      },
      0,
    );

    const dissociatedBands = buildDissociatedBands(rowBuckets);

    return {
      buckets: rowBuckets,
      width,
      comparativeHeight: Math.max(
        ...rowBuckets.map(
          (candidate: ComparatorBucketInterface): number => candidate.comparativeHeight,
        ),
      ),
      dissociatedHeight: dissociatedBands.totalHeight,
      dissociatedMaxBaseRowIndices: dissociatedBands.maxBaseRowIndices,
    };
  };

  if (buckets.length === 0) {
    return [];
  }

  return [buildRow(buckets)];
};
