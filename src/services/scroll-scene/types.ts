import {
  LegendItemInterface,
  VisualizationStateInterface,
} from "@/domain/interfaces";

export interface CellCountInterface {
  comparatorLabel: string;
  baseLabel: string;
  rowCount: number;
  pointCount: number;
}

export interface BucketSegmentInterface {
  key: string;
  label: string;
  color: string;
  rowCount: number;
  pointCount: number;
}

export interface ComparatorBucketInterface {
  label: string;
  segments: BucketSegmentInterface[];
  totalPointCount: number;
  width: number;
  contentWidth: number;
  columnCount: number;
  comparativeHeight: number;
  dissociatedHeight: number;
}

export interface ComparatorRowInterface {
  buckets: ComparatorBucketInterface[];
  width: number;
  comparativeHeight: number;
  dissociatedHeight: number;
  dissociatedMaxBaseRowIndices: number[];
}

export interface BaseSceneBuildResultInterface {
  scene: VisualizationStateInterface;
  legendItems: LegendItemInterface[];
  totalPoints: number;
}
