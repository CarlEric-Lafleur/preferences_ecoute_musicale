import {
  COMPARATIVE_BUCKET_COLUMN_COUNT,
  GROUP_GAP,
  GROUP_MIN_WIDTH,
  GROUP_VERTICAL_GAP,
  POINT_DIAMETER,
  POINT_GAP,
  POINT_ID_PREFIX,
} from "@/domain/constants";
import {
  GroupBucketInterface,
  GroupCountInterface,
  PointNodeInterface,
} from "@/domain/interfaces";

interface PointLayoutResultInterface {
  groups: GroupBucketInterface[];
  points: PointNodeInterface[];
  canvasWidth: number;
  canvasHeight: number;
}

interface RowGroupItemInterface {
  groupCount: GroupCountInterface;
  rowCount: number;
  columnCount: number;
  contentWidth: number;
  width: number;
  height: number;
}

interface RowDefinitionInterface {
  items: RowGroupItemInterface[];
  width: number;
}

const resolveSpacing = (): number => {
  return POINT_DIAMETER + POINT_GAP;
};

const resolveGroupHeight = (rowCount: number, spacing: number): number => {
  return rowCount * spacing - POINT_GAP;
};

const resolveContentWidth = (columnCount: number, spacing: number): number => {
  return columnCount * spacing - POINT_GAP;
};

const resolveRowItems = (
  groupCounts: GroupCountInterface[],
  spacing: number,
): RowGroupItemInterface[] => {
  return groupCounts.map((groupCount: GroupCountInterface): RowGroupItemInterface => {
    const columnCount = COMPARATIVE_BUCKET_COLUMN_COUNT;
    const rowCount = Math.max(1, Math.ceil(groupCount.pointCount / columnCount));
    const contentWidth = resolveContentWidth(columnCount, spacing);
    const height = resolveGroupHeight(rowCount, spacing);

    return {
      groupCount,
      rowCount,
      columnCount,
      contentWidth,
      width: Math.max(contentWidth, GROUP_MIN_WIDTH),
      height,
    };
  });
};

const buildRows = (
  rowItems: RowGroupItemInterface[],
  maxCanvasWidth: number,
): RowDefinitionInterface[] => {
  const rows: RowDefinitionInterface[] = [];

  let currentItems: RowGroupItemInterface[] = [];
  let currentWidth = 0;

  rowItems.forEach((rowItem: RowGroupItemInterface): void => {
    const projectedWidth =
      currentItems.length === 0
        ? rowItem.width
        : currentWidth + GROUP_GAP + rowItem.width;

    if (currentItems.length > 0 && projectedWidth > maxCanvasWidth) {
      rows.push({
        items: currentItems,
        width: currentWidth,
      });
      currentItems = [];
      currentWidth = 0;
    }

    if (currentItems.length > 0) {
      currentWidth += GROUP_GAP;
    }

    currentItems.push(rowItem);
    currentWidth += rowItem.width;
  });

  if (currentItems.length > 0) {
    rows.push({
      items: currentItems,
      width: currentWidth,
    });
  }

  return rows;
};

export const buildPointLayout = (
  groupCounts: GroupCountInterface[],
  maxCanvasWidth: number,
): PointLayoutResultInterface => {
  const points: PointNodeInterface[] = [];
  const groups: GroupBucketInterface[] = [];

  if (groupCounts.length === 0) {
    return {
      groups,
      points,
      canvasWidth: 0,
      canvasHeight: 0,
    };
  }

  const spacing = resolveSpacing();
  const rowItems = resolveRowItems(groupCounts, spacing);
  const rows = buildRows(rowItems, maxCanvasWidth);

  let globalPointIndex = 0;
  let currentY = 0;

  rows.forEach((row: RowDefinitionInterface): void => {
    const rowY = currentY;
    const rowHeight = Math.max(
      ...row.items.map((rowItem: RowGroupItemInterface): number => rowItem.height),
      0,
    );
    const totalGroupWidth = row.items.reduce(
      (sum: number, rowItem: RowGroupItemInterface): number => sum + rowItem.width,
      0,
    );
    const uniformGap =
      row.items.length > 0
        ? Math.max(0, maxCanvasWidth - totalGroupWidth) / (row.items.length + 1)
        : 0;

    let currentX = uniformGap;

    row.items.forEach((rowItem: RowGroupItemInterface): void => {
      const group = rowItem.groupCount;

      const groupPlacement: GroupBucketInterface = {
        key: group.key,
        label: group.label,
        rowCount: group.rowCount,
        pointCount: group.pointCount,
        color: group.color,
        order: group.order,
        x: currentX,
        y: rowY,
        width: rowItem.width,
        height: rowHeight,
        columnCount: rowItem.columnCount,
      };

      groups.push(groupPlacement);

      const xOffset = (rowItem.width - rowItem.contentWidth) / 2;

      for (
        let localPointIndex = 0;
        localPointIndex < groupPlacement.pointCount;
        localPointIndex += 1
      ) {
        const columnIndex = localPointIndex % rowItem.columnCount;
        const rowIndexInGroup = Math.floor(localPointIndex / rowItem.columnCount);

        points.push({
          id: `${POINT_ID_PREFIX}_${globalPointIndex}`,
          groupKey: groupPlacement.key,
          groupLabel: groupPlacement.label,
          color: groupPlacement.color,
          x: groupPlacement.x + xOffset + columnIndex * spacing,
          y: groupPlacement.y + groupPlacement.height - POINT_DIAMETER - rowIndexInGroup * spacing,
          diameter: POINT_DIAMETER,
        });

        globalPointIndex += 1;
      }

      currentX += rowItem.width + uniformGap;
    });

    currentY += rowHeight + GROUP_VERTICAL_GAP;
  });

  const canvasHeight =
    rows.length === 0 ? 0 : Math.max(0, currentY - GROUP_VERTICAL_GAP);

  return {
    groups,
    points,
    canvasWidth: Math.ceil(maxCanvasWidth),
    canvasHeight: Math.ceil(canvasHeight),
  };
};
