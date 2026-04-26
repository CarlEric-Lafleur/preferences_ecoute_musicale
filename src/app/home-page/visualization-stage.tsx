import { GroupLabelsRow } from "@/components/group-labels-row";
import { GroupedPointsCanvas } from "@/components/grouped-points-canvas";
import { HoverInsightBubble } from "@/components/hover-insight-bubble";
import { Legend } from "@/components/legend-section";
import { MapBubbleLegend } from "@/components/map-bubble-legend";
import { StepIndicator } from "@/components/step-indicator";
import { SORT_CRITERION_LABELS, UI_TEXTS } from "@/domain/constants";
import { UiTextKeyEnum } from "@/domain/enums";
import {
  DissociatedSegmentAnnotationInterface,
  LegendItemInterface,
  StepDescriptorInterface,
  VisualizationStateInterface,
} from "@/domain/interfaces";
import { DissociatedInsightInterface } from "@/services/dissociated-insight-service";
import { GroupInsightInterface } from "@/services/hover-insight-service";

interface VisualizationStagePropsInterface {
  currentStep: StepDescriptorInterface;
  displayedState: VisualizationStateInterface;
  displayedSceneIndex: number;
  displayedSceneTotal: number;
  legendItems: LegendItemInterface[];
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
  renderedSvgWidth: number | undefined;
  renderedSvgOffset: number;
  mapBubbleScale: number;
  maxCanvasWidth: number;
  highlightedGroupKey: string | null;
  hoveredGroupInsight: GroupInsightInterface | null;
  dissociatedInsight: DissociatedInsightInterface | null;
  activeDissociatedSegment: DissociatedSegmentAnnotationInterface | null;
  currentStepIndex: number;
  steps: StepDescriptorInterface[];
  onDissociatedSegmentHover: (
    segment: DissociatedSegmentAnnotationInterface | null,
  ) => void;
  onGroupHover: (groupKey: string | null) => void;
  onGroupInsightEnter: () => void;
  onGroupInsightLeave: () => void;
  onStepIndicatorChange: (index: number) => void;
}

export function VisualizationStage({
  currentStep,
  displayedState,
  displayedSceneIndex,
  displayedSceneTotal,
  legendItems,
  canvasContainerRef,
  renderedSvgWidth,
  renderedSvgOffset,
  mapBubbleScale,
  maxCanvasWidth,
  highlightedGroupKey,
  hoveredGroupInsight,
  dissociatedInsight,
  activeDissociatedSegment,
  currentStepIndex,
  steps,
  onDissociatedSegmentHover,
  onGroupHover,
  onGroupInsightEnter,
  onGroupInsightLeave,
  onStepIndicatorChange,
}: VisualizationStagePropsInterface) {
  return (
    <div className="flex flex-1 flex-col min-h-0 px-6 py-4 gap-3">
      <div className="shrink-0 flex items-center gap-3 flex-wrap">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Scene {displayedSceneIndex} / {displayedSceneTotal}
        </div>
        <h3 className="text-xl font-bold tracking-tight text-slate-950">
          {currentStep.scene.title}
        </h3>
        {currentStep.isDissociated && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/55 bg-emerald-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700/80">
            Vue dissociee
          </span>
        )}
      </div>

      {!displayedState.mapMorphOverlay && legendItems.length > 0 && (
        <Legend
          title={UI_TEXTS[UiTextKeyEnum.LegendTitle]}
          items={legendItems}
        />
      )}

      <div
        ref={canvasContainerRef}
        className="relative flex-1 min-h-0 flex flex-col rounded-[30px] border border-slate-200 bg-white p-4 shadow-sm"
      >
        {currentStep.isDissociated &&
          dissociatedInsight &&
          activeDissociatedSegment &&
          renderedSvgWidth &&
          (() => {
            const chartTopInset = 46;
            const chartBottomInset = 26;
            const svgViewHeight =
              displayedState.canvasHeight + chartTopInset + chartBottomInset;
            const scale = renderedSvgWidth / displayedState.canvasWidth;
            const renderedSvgHeight = svgViewHeight * scale;
            const containerPadding = 16;
            const segmentLeft =
              renderedSvgOffset + activeDissociatedSegment.x * scale;
            const segmentRight =
              segmentLeft + activeDissociatedSegment.width * scale;
            const segmentTopInSvg =
              (activeDissociatedSegment.y + chartTopInset) * scale;
            const segmentTop =
              containerPadding +
              (renderedSvgHeight - svgViewHeight * scale) / 2 +
              segmentTopInSvg;
            const segmentHeight = activeDissociatedSegment.height * scale;
            const segmentBottom = segmentTop + segmentHeight;
            const segmentCenterX = (segmentLeft + segmentRight) / 2;
            const bubbleWidth = 300;
            const sidePadding = 22;
            const verticalGap = 64;
            const containerTop = containerPadding;
            const containerBottom = containerPadding + renderedSvgHeight;
            const containerMidY = (containerTop + containerBottom) / 2;
            const canPlaceAbove = segmentTop > containerMidY;
            const belowTop = segmentBottom + verticalGap;
            const bubbleLeft = Math.max(
              sidePadding,
              Math.min(
                segmentCenterX - bubbleWidth / 2,
                maxCanvasWidth - bubbleWidth - sidePadding,
              ),
            );
            const isAboveAverage =
              dissociatedInsight.hoverGroupCount >=
              dissociatedInsight.averageCount;
            const groupCardClass = isAboveAverage
              ? "rounded-lg bg-emerald-50/85 border border-emerald-200 px-2.5 py-1.5"
              : "rounded-lg bg-rose-50/85 border border-rose-200 px-2.5 py-1.5";

            return (
              <div
                className="pointer-events-none absolute z-10 w-[300px] rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-md text-sm leading-relaxed text-slate-700"
                style={
                  canPlaceAbove
                    ? {
                        left: bubbleLeft,
                        top: segmentTop - verticalGap,
                        transform: "translateY(-100%)",
                      }
                    : {
                        left: bubbleLeft,
                        top: belowTop + belowTop/10 + verticalGap,
                      }
                }
              >
                <span>{dissociatedInsight.leadText} </span>
                <strong className="font-semibold text-slate-800">
                  {dissociatedInsight.hoverText}
                </strong>

                <div className="mt-3 border-t border-slate-200/90 pt-2">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className={groupCardClass}>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        {dissociatedInsight.hoverGroupLabel}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {dissociatedInsight.hoverGroupCount.toLocaleString()}{" "}
                        utilisateurs
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5">
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        Moyenne
                      </p>
                      <p className="text-sm font-semibold text-slate-800">
                        {dissociatedInsight.averageCount.toLocaleString()}{" "}
                        utilisateurs
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

        {hoveredGroupInsight &&
          renderedSvgWidth &&
          (() => {
            const scale = renderedSvgWidth / hoveredGroupInsight.svgCanvasWidth;
            const groupLeft =
              renderedSvgOffset + hoveredGroupInsight.svgX * scale;
            const groupRight = groupLeft + hoveredGroupInsight.svgWidth * scale;
            const bubbleWidth = 320;
            const padding = 12;
            const horizontalNudge = 20;
            const placeRight =
              groupRight + bubbleWidth + padding <= maxCanvasWidth;
            const rawLeft = placeRight
              ? groupRight + padding + horizontalNudge
              : groupLeft - bubbleWidth - padding + horizontalNudge;
            const position = {
              left: Math.max(
                padding,
                Math.min(rawLeft, maxCanvasWidth - bubbleWidth - padding),
              ),
            };

            return (
              <div
                className="pointer-events-auto absolute bottom-4 z-20 w-80"
                style={position}
                onMouseEnter={onGroupInsightEnter}
                onMouseLeave={onGroupInsightLeave}
              >
                <HoverInsightBubble insight={hoveredGroupInsight} />
              </div>
            );
          })()}

        {displayedState.mapMorphOverlay && (
          <div className="absolute top-4 left-4 z-10">
            <MapBubbleLegend
              countryBubbles={displayedState.mapMorphOverlay.countryBubbles}
              bubbleScale={mapBubbleScale}
            />
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden">
          <GroupedPointsCanvas
            ariaLabel={
              displayedState.mapMorphOverlay
                ? `Carte : ${currentStep.scene.title}`
                : currentStep.scene.title
            }
            points={displayedState.points}
            groups={displayedState.groups}
            mapMorphOverlay={displayedState.mapMorphOverlay}
            highlightedGroupKey={highlightedGroupKey}
            dissociatedCategoryTotals={displayedState.dissociatedCategoryTotals}
            dissociatedSegments={displayedState.dissociatedSegments}
            canvasWidth={displayedState.canvasWidth}
            canvasHeight={displayedState.canvasHeight}
            onDissociatedSegmentHover={onDissociatedSegmentHover}
            onGroupHover={onGroupHover}
          />
        </div>

        {displayedState.groups.length > 0 && (
          <GroupLabelsRow
            groups={displayedState.groups}
            activeGroupKey={highlightedGroupKey}
            groupingVariableLabel={
              SORT_CRITERION_LABELS[displayedState.selectedSortCriterion]
            }
            canvasWidth={displayedState.canvasWidth}
            canvasHeight={displayedState.canvasHeight}
            renderedWidth={renderedSvgWidth}
            renderedOffset={renderedSvgOffset}
            onGroupHover={onGroupHover}
          />
        )}
      </div>

      <StepIndicator
        steps={steps}
        currentIndex={currentStepIndex}
        onChange={onStepIndicatorChange}
      />
    </div>
  );
}
