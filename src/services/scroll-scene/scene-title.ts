import {
  SCENE_TITLE_BASE_PREFIX,
  SCENE_TITLE_COMPARISON_PREFIX,
  SCENE_TITLE_CONNECTOR,
  SCENE_TITLE_DISSOCIATED_SUFFIX,
  SCENE_TITLE_MAP_MORPH,
  SORT_CRITERION_LABELS,
} from "@/domain/constants";
import { SceneTypeEnum, SortCriterionEnum } from "@/domain/enums";

export const buildSceneTitle = (
  sceneType: SceneTypeEnum,
  baseCriterion: SortCriterionEnum,
  comparatorCriterion: SortCriterionEnum,
): string => {
  if (sceneType === SceneTypeEnum.MapMorph) {
    return SCENE_TITLE_MAP_MORPH;
  }

  const baseLabel = SORT_CRITERION_LABELS[baseCriterion];
  const comparatorLabel = SORT_CRITERION_LABELS[comparatorCriterion];

  if (sceneType === SceneTypeEnum.BaseOverview) {
    return `${SCENE_TITLE_BASE_PREFIX} ${baseLabel}`;
  }

  if (sceneType === SceneTypeEnum.Comparative) {
    return `${SCENE_TITLE_COMPARISON_PREFIX} ${baseLabel} ${SCENE_TITLE_CONNECTOR} ${comparatorLabel}`;
  }

  return `${SCENE_TITLE_COMPARISON_PREFIX} ${baseLabel} ${SCENE_TITLE_CONNECTOR} ${comparatorLabel} - ${SCENE_TITLE_DISSOCIATED_SUFFIX}`;
};
