"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DraggableHelloDot } from "@/components/draggable-hello-dot";
import { StatusPanel } from "@/components/status-panel";
import {
  DEFAULT_AGGREGATION_PRESET,
  DEFAULT_SORT_CRITERION,
  GROUP_LABEL_ROW_HEIGHT,
  UI_TEXTS,
  VISUALIZATION_CANVAS_FALLBACK_WIDTH,
  VISUALIZATION_CANVAS_MIN_WIDTH,
} from "@/domain/constants";
import {
  DataLoadStatusEnum,
  SceneTypeEnum,
  UiTextKeyEnum,
} from "@/domain/enums";
import {
  DissociatedSegmentAnnotationInterface,
  ScrollSceneBundleInterface,
  ScrollSceneInterface,
  StepDescriptorInterface,
} from "@/domain/interfaces";
import { useListenerData } from "@/hooks/use-listener-data";
import { buildDissociatedInsight } from "@/services/dissociated-insight-service";
import { buildScrollSceneBundle } from "@/services/scroll-scene-service";
import { computeGroupInsight } from "@/services/hover-insight-service";
import { SortHeader } from "@/app/home-page/sort-header";
import { SceneTransitionModal } from "@/app/home-page/scene-transition-modal";
import { useSceneNavigation } from "@/app/home-page/use-scene-navigation";
import { VisualizationStage } from "@/app/home-page/visualization-stage";

interface HoveredGroupContextInterface {
  sceneId: string;
  groupKey: string;
}

interface HoveredDissociatedSegmentContextInterface {
  sceneId: string;
  segment: DissociatedSegmentAnnotationInterface;
}

export default function HomePage() {
  const dataLoadState = useListenerData();
  const [selectedSortCriterion, setSelectedSortCriterion] = useState(
    DEFAULT_SORT_CRITERION,
  );

  const [hoveredGroupContext, setHoveredGroupContext] =
    useState<HoveredGroupContextInterface | null>(null);
  const [
    hoveredDissociatedSegmentContext,
    setHoveredDissociatedSegmentContext,
  ] = useState<HoveredDissociatedSegmentContextInterface | null>(null);
  const dismissInsightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const [maxCanvasWidth, setMaxCanvasWidth] = useState(
    VISUALIZATION_CANVAS_FALLBACK_WIDTH,
  );
  const [canvasContainerHeight, setCanvasContainerHeight] = useState(0);

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const effectiveCanvasWidth = useMemo((): number => {
    return Math.max(maxCanvasWidth - 16, VISUALIZATION_CANVAS_MIN_WIDTH);
  }, [maxCanvasWidth]);

  const sceneBundle = useMemo<ScrollSceneBundleInterface>(() => {
    return buildScrollSceneBundle(
      dataLoadState.records,
      selectedSortCriterion,
      DEFAULT_AGGREGATION_PRESET,
      effectiveCanvasWidth,
    );
  }, [dataLoadState.records, effectiveCanvasWidth, selectedSortCriterion]);

  const steps = useMemo<StepDescriptorInterface[]>(() => {
    return sceneBundle.scenes.flatMap((scene: ScrollSceneInterface) => {
      const base: StepDescriptorInterface = { scene, isDissociated: false };
      if (
        scene.sceneType !== SceneTypeEnum.BaseOverview &&
        scene.hoverVisualizationState
      ) {
        return [base, { scene, isDissociated: true }];
      }
      return [base];
    });
  }, [sceneBundle.scenes]);

  const {
    currentStepIndex,
    setCurrentStepIndex,
    onStepIndicatorChange,
    modalY,
    modalTransition,
    modalText,
    modalIsConclusion,
  } = useSceneNavigation({
    steps,
    selectedSortCriterion,
    dataStatus: dataLoadState.status,
  });

  useEffect(() => {
    const container = canvasContainerRef.current;

    if (!container) {
      return;
    }

    const observer = new ResizeObserver((entries: ResizeObserverEntry[]) => {
      if (entries.length === 0) {
        return;
      }

      const { width, height } = entries[0].contentRect;
      const nextWidth = Math.floor(width);

      if (nextWidth > 0) {
        setMaxCanvasWidth(nextWidth);
      }

      setCanvasContainerHeight(Math.floor(height));
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, [dataLoadState.status]);

  const currentStep = steps[currentStepIndex] ?? null;

  const mapSceneCount = useMemo((): number => {
    return sceneBundle.scenes.filter(
      (scene: ScrollSceneInterface): boolean =>
        scene.sceneType === SceneTypeEnum.MapMorph,
    ).length;
  }, [sceneBundle.scenes]);

  const firstMapSceneIndex = useMemo((): number => {
    return sceneBundle.scenes.findIndex(
      (scene: ScrollSceneInterface): boolean =>
        scene.sceneType === SceneTypeEnum.MapMorph,
    );
  }, [sceneBundle.scenes]);

  const displayedSceneTotal = useMemo((): number => {
    if (mapSceneCount <= 1) {
      return sceneBundle.scenes.length;
    }

    return sceneBundle.scenes.length - (mapSceneCount - 1);
  }, [mapSceneCount, sceneBundle.scenes.length]);

  const displayedSceneIndex = useMemo((): number => {
    if (!currentStep) {
      return 0;
    }

    if (
      currentStep.scene.sceneType === SceneTypeEnum.MapMorph &&
      firstMapSceneIndex >= 0
    ) {
      return firstMapSceneIndex + 1;
    }

    return currentStep.scene.index + 1;
  }, [currentStep, firstMapSceneIndex]);

  const displayedState = currentStep
    ? currentStep.isDissociated
      ? currentStep.scene.hoverVisualizationState!
      : currentStep.scene.visualizationState
    : null;

  const { renderedSvgWidth, renderedSvgOffset } = useMemo(() => {
    const hasGroups = (displayedState?.groups?.length ?? 0) > 0;
    const svgContainerHeight = Math.max(
      0,
      canvasContainerHeight - (hasGroups ? GROUP_LABEL_ROW_HEIGHT : 0),
    );

    if (!displayedState || maxCanvasWidth === 0 || svgContainerHeight === 0) {
      return { renderedSvgWidth: undefined, renderedSvgOffset: 0 };
    }

    const svgEffectiveHeight = displayedState.canvasHeight + 72;
    const scaleX = maxCanvasWidth / displayedState.canvasWidth;
    const scaleY = svgContainerHeight / svgEffectiveHeight;
    const scale = Math.min(scaleX, scaleY);
    const width = displayedState.canvasWidth * scale;
    const offset = (maxCanvasWidth - width) / 2;

    return { renderedSvgWidth: width, renderedSvgOffset: Math.max(0, offset) };
  }, [displayedState, maxCanvasWidth, canvasContainerHeight]);

  const mapBubbleScale = useMemo((): number => {
    if (!renderedSvgWidth || !displayedState) return 1;
    return renderedSvgWidth / displayedState.canvasWidth;
  }, [renderedSvgWidth, displayedState]);

  const highlightedGroupKey =
    currentStep && hoveredGroupContext?.sceneId === currentStep.scene.id
      ? hoveredGroupContext.groupKey
      : null;

  const hoveredGroupInsight = useMemo(() => {
    if (currentStep?.isDissociated) return null;
    if (!highlightedGroupKey || !displayedState || !currentStep) return null;
    const { baseCriterion, comparisonCriterion } = currentStep.scene;
    return computeGroupInsight(
      displayedState,
      highlightedGroupKey,
      baseCriterion,
      comparisonCriterion,
    );
  }, [highlightedGroupKey, displayedState, currentStep]);

  const activeDissociatedSegment =
    currentStep &&
    hoveredDissociatedSegmentContext?.sceneId === currentStep.scene.id
      ? hoveredDissociatedSegmentContext.segment
      : null;

  const dissociatedInsight = useMemo(() => {
    if (
      !currentStep?.isDissociated ||
      !displayedState?.dissociatedSegments ||
      !activeDissociatedSegment
    ) {
      return null;
    }

    return buildDissociatedInsight(
      activeDissociatedSegment,
      displayedState.dissociatedSegments,
      currentStep.scene.baseCriterion,
      currentStep.scene.comparisonCriterion,
    );
  }, [currentStep, displayedState, activeDissociatedSegment]);

  const loadingMessage = UI_TEXTS[UiTextKeyEnum.LoadingMessage];
  const errorMessage = `${UI_TEXTS[UiTextKeyEnum.ErrorMessagePrefix]}: ${dataLoadState.errorMessage}`;

  const handleDissociatedSegmentHover = (
    segment: DissociatedSegmentAnnotationInterface | null,
  ) => {
    if (!currentStep) {
      return;
    }

    if (!segment) {
      setHoveredDissociatedSegmentContext((current) =>
        current?.sceneId === currentStep.scene.id ? null : current,
      );
      return;
    }

    setHoveredDissociatedSegmentContext({
      sceneId: currentStep.scene.id,
      segment,
    });
  };

  const handleGroupHover = (groupKey: string | null) => {
    if (!currentStep) {
      return;
    }

    if (!groupKey) {
      dismissInsightTimerRef.current = setTimeout(() => {
        setHoveredGroupContext((current) =>
          current?.sceneId === currentStep.scene.id ? null : current,
        );
      }, 200);
      return;
    }

    if (dismissInsightTimerRef.current) {
      clearTimeout(dismissInsightTimerRef.current);
    }

    setHoveredGroupContext({
      sceneId: currentStep.scene.id,
      groupKey,
    });
  };

  const handleGroupInsightEnter = () => {
    if (dismissInsightTimerRef.current) {
      clearTimeout(dismissInsightTimerRef.current);
    }
  };

  const handleGroupInsightLeave = () => {
    dismissInsightTimerRef.current = setTimeout(() => {
      setHoveredGroupContext(null);
    }, 100);
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col text-slate-900">
      <SortHeader
        selectedSortCriterion={selectedSortCriterion}
        onSortCriterionChange={setSelectedSortCriterion}
        onResetStep={() => setCurrentStepIndex(0)}
      />

      <main className="flex-1 flex flex-col overflow-hidden min-h-0">
        {dataLoadState.status === DataLoadStatusEnum.Loading && (
          <div className="flex flex-1 items-center justify-center px-6">
            <StatusPanel message={loadingMessage} />
          </div>
        )}

        {dataLoadState.status === DataLoadStatusEnum.Error && (
          <div className="flex flex-1 items-center justify-center px-6">
            <StatusPanel message={errorMessage} />
          </div>
        )}

        {dataLoadState.status === DataLoadStatusEnum.Success &&
          currentStep &&
          displayedState && (
            <VisualizationStage
              currentStep={currentStep}
              displayedState={displayedState}
              displayedSceneIndex={displayedSceneIndex}
              displayedSceneTotal={displayedSceneTotal}
              legendItems={sceneBundle.legendItems}
              canvasContainerRef={canvasContainerRef}
              renderedSvgWidth={renderedSvgWidth}
              renderedSvgOffset={renderedSvgOffset}
              mapBubbleScale={mapBubbleScale}
              maxCanvasWidth={maxCanvasWidth}
              highlightedGroupKey={highlightedGroupKey}
              hoveredGroupInsight={hoveredGroupInsight}
              dissociatedInsight={dissociatedInsight}
              activeDissociatedSegment={activeDissociatedSegment}
              currentStepIndex={currentStepIndex}
              steps={steps}
              onDissociatedSegmentHover={handleDissociatedSegmentHover}
              onGroupHover={handleGroupHover}
              onGroupInsightEnter={handleGroupInsightEnter}
              onGroupInsightLeave={handleGroupInsightLeave}
              onStepIndicatorChange={onStepIndicatorChange}
            />
          )}
      </main>

      <DraggableHelloDot
        sceneType={currentStep?.scene.sceneType}
        isDissociated={currentStep?.isDissociated ?? false}
        isLastStep={currentStepIndex === steps.length - 1}
      />

      {modalText !== null && (
        <SceneTransitionModal
          modalText={modalText}
          modalY={modalY}
          modalTransition={modalTransition}
          modalIsConclusion={modalIsConclusion}
        />
      )}
    </div>
  );
}
