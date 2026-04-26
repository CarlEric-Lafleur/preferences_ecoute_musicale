import { AggregationPresetEnum, SortCriterionEnum } from "@/domain/enums";

const SORT_CRITERION_SET = new Set<string>(Object.values(SortCriterionEnum));
const AGGREGATION_PRESET_SET = new Set<string>(Object.values(AggregationPresetEnum));

export const toSortCriterionEnum = (value: string): SortCriterionEnum => {
  if (SORT_CRITERION_SET.has(value)) {
    return value as SortCriterionEnum;
  }
  return SortCriterionEnum.SubscriptionType;
};

export const aggregationPresetToNumber = (
  preset: AggregationPresetEnum,
): number => {
  return Number(preset);
};
