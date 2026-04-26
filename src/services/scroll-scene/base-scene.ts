import { AggregationPresetEnum, SortCriterionEnum } from "@/domain/enums";
import {
  GroupCountInterface,
  LegendItemInterface,
  ListenerRecordInterface,
} from "@/domain/interfaces";
import { buildGroupCounts } from "@/services/grouping-service";
import { buildPointLayout } from "@/services/point-layout-service";
import { BaseSceneBuildResultInterface } from "@/services/scroll-scene/types";

export const buildBaseScene = (
  records: ListenerRecordInterface[],
  baseCriterion: SortCriterionEnum,
  aggregationPreset: AggregationPresetEnum,
  maxCanvasWidth: number,
): BaseSceneBuildResultInterface => {
  const baseGroups = buildGroupCounts(records, baseCriterion, aggregationPreset);
  const layout = buildPointLayout(baseGroups.groups, maxCanvasWidth);

  const legendItems = baseGroups.groups.map(
    (group: GroupCountInterface): LegendItemInterface => {
      return {
        key: group.key,
        label: group.label,
        color: group.color,
      };
    },
  );

  return {
    scene: {
      selectedSortCriterion: baseCriterion,
      selectedAggregationPreset: aggregationPreset,
      totalRows: records.length,
      totalPoints: baseGroups.totalPoints,
      groups: layout.groups,
      points: layout.points,
      canvasWidth: layout.canvasWidth,
      canvasHeight: layout.canvasHeight,
    },
    legendItems,
    totalPoints: baseGroups.totalPoints,
  };
};
