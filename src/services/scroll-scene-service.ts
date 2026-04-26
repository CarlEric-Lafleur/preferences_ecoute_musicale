import {
  SCENE_ID_PREFIX,
  SCROLL_COMPARISON_CRITERION_ORDER,
} from "@/domain/constants";
import {
  AggregationPresetEnum,
  SceneTypeEnum,
  SortCriterionEnum,
} from "@/domain/enums";
import {
  ListenerRecordInterface,
  ScrollSceneBundleInterface,
  ScrollSceneInterface,
} from "@/domain/interfaces";
import { buildMapMorphData } from "@/services/map-data-service";
import { buildBaseScene } from "@/services/scroll-scene/base-scene";
import { buildBivariateVisualization } from "@/services/scroll-scene/bivariate-visualization";
import { buildSceneTitle } from "@/services/scroll-scene/scene-title";

export const buildScrollSceneBundle = (
  records: ListenerRecordInterface[],
  baseCriterion: SortCriterionEnum,
  aggregationPreset: AggregationPresetEnum,
  maxCanvasWidth: number,
): ScrollSceneBundleInterface => {
  if (records.length === 0) {
    return {
      scenes: [],
      legendItems: [],
    };
  }

  const baseScene = buildBaseScene(
    records,
    baseCriterion,
    aggregationPreset,
    maxCanvasWidth,
  );

  const scenes: ScrollSceneInterface[] = [
    {
      id: `${SCENE_ID_PREFIX}_0`,
      index: 0,
      sceneType: SceneTypeEnum.BaseOverview,
      baseCriterion,
      comparisonCriterion: baseCriterion,
      title: buildSceneTitle(SceneTypeEnum.BaseOverview, baseCriterion, baseCriterion),
      visualizationState: baseScene.scene,
    },
  ];

  const comparisonCriteria = SCROLL_COMPARISON_CRITERION_ORDER.filter(
    (criterion: SortCriterionEnum): boolean => criterion !== baseCriterion,
  );

  comparisonCriteria.forEach((comparisonCriterion: SortCriterionEnum): void => {
    const comparativeState = buildBivariateVisualization(
      SceneTypeEnum.Comparative,
      baseCriterion,
      comparisonCriterion,
      aggregationPreset,
      baseScene.legendItems,
      records,
      baseScene.totalPoints,
      maxCanvasWidth,
    );

    scenes.push({
      id: `${SCENE_ID_PREFIX}_${scenes.length}`,
      index: scenes.length,
      sceneType: SceneTypeEnum.Comparative,
      baseCriterion,
      comparisonCriterion,
      title: buildSceneTitle(
        SceneTypeEnum.Comparative,
        baseCriterion,
        comparisonCriterion,
      ),
      visualizationState: comparativeState,
      hoverVisualizationState: buildBivariateVisualization(
        SceneTypeEnum.Dissociated,
        baseCriterion,
        comparisonCriterion,
        aggregationPreset,
        baseScene.legendItems,
        records,
        baseScene.totalPoints,
        maxCanvasWidth,
      ),
    });
  });

  const minimumMapCanvasHeight = 520;
  const mapCanvasHeight = Math.max(baseScene.scene.canvasHeight, minimumMapCanvasHeight);
  const mapMorphState = buildMapMorphData(
    records,
    baseScene.totalPoints,
    maxCanvasWidth,
    mapCanvasHeight,
  );

  const totalMapCountries = mapMorphState.countryBubbles.length;
  const mapSceneSteps = Math.max(1, totalMapCountries);

  for (let visibleCountryCount = 1; visibleCountryCount <= mapSceneSteps; visibleCountryCount += 1) {
    scenes.push({
      id: `${SCENE_ID_PREFIX}_${scenes.length}`,
      index: scenes.length,
      sceneType: SceneTypeEnum.MapMorph,
      baseCriterion,
      comparisonCriterion: SortCriterionEnum.Country,
      title: buildSceneTitle(SceneTypeEnum.MapMorph, baseCriterion, SortCriterionEnum.Country),
      visualizationState: {
        selectedSortCriterion: SortCriterionEnum.Country,
        selectedAggregationPreset: aggregationPreset,
        totalRows: records.length,
        totalPoints: mapMorphState.points.length,
        groups: [],
        points: mapMorphState.points,
        mapMorphOverlay: {
          countryBubbles: mapMorphState.countryBubbles,
          minimumMinutes: mapMorphState.minimumMinutes,
          maximumMinutes: mapMorphState.maximumMinutes,
          visibleCountryCount: Math.min(visibleCountryCount, totalMapCountries),
        },
        canvasWidth: maxCanvasWidth,
        canvasHeight: mapCanvasHeight,
      },
    });
  }

  return {
    scenes,
    legendItems: baseScene.legendItems,
  };
};
