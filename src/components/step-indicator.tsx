import {
  STEP_INDICATOR_ACTIVE_COLOR,
  STEP_INDICATOR_ACTIVE_SIZE,
  STEP_INDICATOR_DEFAULT_COLOR,
  STEP_INDICATOR_DEFAULT_SIZE,
  STEP_INDICATOR_DISSOCIATED_COLOR,
  STEP_INDICATOR_DISSOCIATED_RADIUS,
  STEP_INDICATOR_INNER_COLOR,
  STEP_INDICATOR_MAP_ACTIVE_INNER_SIZE,
  STEP_INDICATOR_MAP_DEFAULT_INNER_SIZE,
  STEP_INDICATOR_ROUND_RADIUS,
  STEP_INDICATOR_TRANSITION,
} from "@/domain/constants";
import { SceneTypeEnum } from "@/domain/enums";
import { StepDescriptorInterface } from "@/domain/interfaces";

interface StepIndicatorPropsInterface {
  steps: StepDescriptorInterface[];
  currentIndex: number;
  onChange: (index: number) => void;
}

export function StepIndicator(props: StepIndicatorPropsInterface) {
  const displaySteps = props.steps.reduce(
    (
      accumulator: Array<{
        key: string;
        firstIndex: number;
        lastIndex: number;
        isDissociated: boolean;
        isMapProgress: boolean;
        title: string;
      }>,
      step,
      index,
    ) => {
      const isMapStep = step.scene.sceneType === SceneTypeEnum.MapMorph;

      if (!isMapStep) {
        accumulator.push({
          key: `${step.scene.id}_${step.isDissociated ? "d" : "b"}_${index}`,
          firstIndex: index,
          lastIndex: index,
          isDissociated: step.isDissociated,
          isMapProgress: false,
          title: `${step.scene.title}${step.isDissociated ? " - vue dissociee" : ""}`,
        });

        return accumulator;
      }

      const previous = accumulator[accumulator.length - 1];
      if (previous?.isMapProgress) {
        previous.lastIndex = index;
        return accumulator;
      }

      accumulator.push({
        key: "map-progress",
        firstIndex: index,
        lastIndex: index,
        isDissociated: false,
        isMapProgress: true,
        title: step.scene.title,
      });

      return accumulator;
    },
    [],
  );

  return (
    <div className="shrink-0 flex flex-col items-center gap-2 pb-1">
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {displaySteps.map((step, displayIndex) => {
          const isActive =
            props.currentIndex >= step.firstIndex && props.currentIndex <= step.lastIndex;
          const isDissociated = step.isDissociated;
          const isMapProgress = step.isMapProgress;
          const mapStepCount = step.lastIndex - step.firstIndex + 1;
          const mapProgress =
            isMapProgress && isActive
              ? (props.currentIndex - step.firstIndex + 1) / Math.max(1, mapStepCount)
              : 0;
          const progressAngle = `${Math.max(0, Math.min(360, Math.round(mapProgress * 360)))}deg`;

          return (
            <button
              key={step.key}
              type="button"
              aria-label={`Aller a l'etape ${displayIndex + 1}`}
              onClick={() => props.onChange(step.firstIndex)}
              title={
                isMapProgress
                  ? `${step.title} - progression ${Math.round(mapProgress * 100)}%`
                  : step.title
              }
              style={{
                width: isActive ? STEP_INDICATOR_ACTIVE_SIZE : STEP_INDICATOR_DEFAULT_SIZE,
                height: isActive ? STEP_INDICATOR_ACTIVE_SIZE : STEP_INDICATOR_DEFAULT_SIZE,
                borderRadius: isMapProgress
                  ? STEP_INDICATOR_ROUND_RADIUS
                  : isDissociated
                  ? STEP_INDICATOR_DISSOCIATED_RADIUS
                  : STEP_INDICATOR_ROUND_RADIUS,
                background: isMapProgress
                  ? `conic-gradient(${isActive ? STEP_INDICATOR_ACTIVE_COLOR : STEP_INDICATOR_DISSOCIATED_COLOR} ${progressAngle}, ${STEP_INDICATOR_DEFAULT_COLOR} ${progressAngle})`
                  : isActive
                  ? STEP_INDICATOR_ACTIVE_COLOR
                  : isDissociated
                  ? STEP_INDICATOR_DISSOCIATED_COLOR
                  : STEP_INDICATOR_DEFAULT_COLOR,
                transform:
                  isMapProgress
                    ? "none"
                    : isDissociated && !isActive
                    ? "rotate(45deg)"
                    : "none",
                transition: STEP_INDICATOR_TRANSITION,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                padding: 0,
              }}
            >
              {isMapProgress && (
                <span
                  aria-hidden="true"
                  style={{
                    width: isActive
                      ? STEP_INDICATOR_MAP_ACTIVE_INNER_SIZE
                      : STEP_INDICATOR_MAP_DEFAULT_INNER_SIZE,
                    height: isActive
                      ? STEP_INDICATOR_MAP_ACTIVE_INNER_SIZE
                      : STEP_INDICATOR_MAP_DEFAULT_INNER_SIZE,
                    borderRadius: STEP_INDICATOR_ROUND_RADIUS,
                    backgroundColor: STEP_INDICATOR_INNER_COLOR,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
      <span className="text-xs text-slate-400 select-none">Defiler pour naviguer</span>
    </div>
  );
}
