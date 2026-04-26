import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { SCROLL_DELTA_THRESHOLD, STEP_COOLDOWN_MS } from "@/domain/constants";
import {
  DataLoadStatusEnum,
  SceneTypeEnum,
  SortCriterionEnum,
} from "@/domain/enums";
import { StepDescriptorInterface } from "@/domain/interfaces";
import {
  getMapMorphConclusionText,
  getSceneTransitionText,
  INTRODUCTION_TEXT,
  MAP_SCENE_EPILOGUE_TEXT,
} from "@/domain/scene-transition-texts";

interface SceneNavigationResultInterface {
  currentStepIndex: number;
  setCurrentStepIndex: Dispatch<SetStateAction<number>>;
  onStepIndicatorChange: (index: number) => void;
  modalY: number;
  modalTransition: string;
  modalText: string | null;
  modalIsConclusion: boolean;
}

interface SceneNavigationInputInterface {
  steps: StepDescriptorInterface[];
  selectedSortCriterion: SortCriterionEnum;
  dataStatus: DataLoadStatusEnum;
}

const MODAL_SENSITIVITY = 0.32;
const MODAL_Y_LIMIT = 110;
const MODAL_PINNED_COOLDOWN_MS = 1000;

export const useSceneNavigation = ({
  steps,
  selectedSortCriterion,
  dataStatus,
}: SceneNavigationInputInterface): SceneNavigationResultInterface => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const currentStepIndexRef = useRef(0);

  const lastStepTimeRef = useRef(0);
  const scrollAccumulatorRef = useRef(0);
  const scrollResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [modalY, setModalY] = useState(MODAL_Y_LIMIT);
  const modalYRef = useRef(MODAL_Y_LIMIT);
  const modalActiveRef = useRef(false);
  const modalDirectionRef = useRef<1 | -1>(1);
  const [modalTransition, setModalTransition] = useState("none");
  const pendingNextStepRef = useRef<number | null>(null);
  const mapEpilogueShownRef = useRef(false);
  const modalPinnedRef = useRef(false);
  const modalPinnedAtRef = useRef(0);
  const pendingForwardStepRef = useRef<number | null>(null);
  const [modalText, setModalText] = useState<string | null>(null);
  const [modalIsConclusion, setModalIsConclusion] = useState(false);
  const modalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const introModalShownRef = useRef(false);
  const pendingInitialTransitionRef = useRef(false);
  const lastSortCriterionRef = useRef(selectedSortCriterion);

  useEffect(() => {
    currentStepIndexRef.current = currentStepIndex;
  }, [currentStepIndex]);

  useEffect(() => {
    if (dataStatus !== DataLoadStatusEnum.Success) {
      return;
    }

    const isFirstLoad = !introModalShownRef.current;
    const isCriterionChange =
      lastSortCriterionRef.current !== selectedSortCriterion;

    if (!isFirstLoad && !isCriterionChange) {
      return;
    }

    introModalShownRef.current = true;
    lastSortCriterionRef.current = selectedSortCriterion;

    if (modalTimerRef.current) {
      clearTimeout(modalTimerRef.current);
    }

    modalActiveRef.current = false;
    modalYRef.current = MODAL_Y_LIMIT;
    scrollAccumulatorRef.current = 0;
    mapEpilogueShownRef.current = false;
    modalPinnedRef.current = false;

    modalTimerRef.current = setTimeout(() => {
      setCurrentStepIndex(0);
      currentStepIndexRef.current = 0;
      pendingNextStepRef.current = isFirstLoad ? 0 : 1;
      pendingInitialTransitionRef.current = isFirstLoad;
      setModalText(
        isFirstLoad
          ? INTRODUCTION_TEXT
          : getSceneTransitionText(selectedSortCriterion, selectedSortCriterion),
      );
      setModalIsConclusion(false);
      modalActiveRef.current = true;
      modalYRef.current = 0;
      setModalTransition("none");
      setModalY(0);
    }, 300);
  }, [dataStatus, selectedSortCriterion]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();

      if (modalActiveRef.current) {
        if (modalPinnedRef.current) {
          if (Date.now() - modalPinnedAtRef.current < MODAL_PINNED_COOLDOWN_MS) {
            return;
          }

          if (e.deltaY < 0) {
            pendingForwardStepRef.current = null;
            modalPinnedRef.current = false;
            mapEpilogueShownRef.current = false;
            modalActiveRef.current = false;
            modalYRef.current = -MODAL_Y_LIMIT;
            setModalTransition("transform 0.4s cubic-bezier(0.22,1,0.36,1)");
            setModalY(-MODAL_Y_LIMIT);
          } else if (e.deltaY > 0) {
            const forwardStep = pendingForwardStepRef.current;
            pendingForwardStepRef.current = null;
            modalPinnedRef.current = false;
            modalActiveRef.current = false;
            modalYRef.current = MODAL_Y_LIMIT;
            setModalTransition("none");
            setModalY(MODAL_Y_LIMIT);

            if (forwardStep !== null) {
              setCurrentStepIndex(forwardStep);
              currentStepIndexRef.current = forwardStep;
              lastStepTimeRef.current = Date.now();
            }
          }

          return;
        }

        const direction = modalDirectionRef.current;
        const nextModalY = modalYRef.current - e.deltaY * MODAL_SENSITIVITY;

        if (
          (direction === 1 && nextModalY >= MODAL_Y_LIMIT) ||
          (direction === -1 && nextModalY <= -MODAL_Y_LIMIT)
        ) {
          modalActiveRef.current = false;
          pendingNextStepRef.current = null;
          modalYRef.current = direction === 1 ? MODAL_Y_LIMIT : -MODAL_Y_LIMIT;
          setModalTransition("none");
          setModalY(direction === 1 ? MODAL_Y_LIMIT : -MODAL_Y_LIMIT);
          return;
        }

        if (
          (direction === 1 && nextModalY <= -MODAL_Y_LIMIT) ||
          (direction === -1 && nextModalY >= MODAL_Y_LIMIT)
        ) {
          const nextStep = pendingNextStepRef.current;
          pendingNextStepRef.current = null;

          if (nextStep !== null) {
            modalActiveRef.current = false;
            modalYRef.current = direction === 1 ? MODAL_Y_LIMIT : -MODAL_Y_LIMIT;
            setModalTransition("none");
            setModalY(direction === 1 ? MODAL_Y_LIMIT : -MODAL_Y_LIMIT);
            setCurrentStepIndex(nextStep);
            currentStepIndexRef.current = nextStep;
            lastStepTimeRef.current = Date.now();
          } else {
            modalPinnedRef.current = true;
            modalPinnedAtRef.current = Date.now();
            modalYRef.current = 0;
            setModalTransition("transform 0.35s cubic-bezier(0.22,1,0.36,1)");
            setModalY(0);
          }

          return;
        }

        modalYRef.current = nextModalY;
        setModalTransition("none");
        setModalY(nextModalY);
        return;
      }

      if (now - lastStepTimeRef.current < STEP_COOLDOWN_MS) {
        return;
      }

      if (
        (e.deltaY > 0 && scrollAccumulatorRef.current < 0) ||
        (e.deltaY < 0 && scrollAccumulatorRef.current > 0)
      ) {
        scrollAccumulatorRef.current = 0;
      }

      scrollAccumulatorRef.current += e.deltaY;

      if (scrollResetTimerRef.current) {
        clearTimeout(scrollResetTimerRef.current);
      }

      scrollResetTimerRef.current = setTimeout(() => {
        scrollAccumulatorRef.current = 0;
      }, 300);

      if (Math.abs(scrollAccumulatorRef.current) < SCROLL_DELTA_THRESHOLD) {
        return;
      }

      scrollAccumulatorRef.current = 0;
      lastStepTimeRef.current = now;

      if (e.deltaY > 0) {
        const current = currentStepIndexRef.current;
        const next = Math.min(current + 1, steps.length - 1);

        if (pendingInitialTransitionRef.current && current === 0) {
          const introText = getSceneTransitionText(
            selectedSortCriterion,
            selectedSortCriterion,
          );

          if (introText !== null) {
            pendingInitialTransitionRef.current = false;
            modalDirectionRef.current = 1;
            pendingNextStepRef.current = 1;
            modalActiveRef.current = true;
            setModalText(introText);
            setModalIsConclusion(false);

            const startY = Math.min(
              MODAL_Y_LIMIT,
              Math.max(-MODAL_Y_LIMIT, MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
            );
            modalYRef.current = startY;
            setModalTransition("none");
            setModalY(startY);
            return;
          }

          pendingInitialTransitionRef.current = false;
        }

        if (next === current) {
          if (
            steps[current]?.scene.sceneType === SceneTypeEnum.MapMorph &&
            !mapEpilogueShownRef.current
          ) {
            mapEpilogueShownRef.current = true;
            modalDirectionRef.current = 1;
            pendingNextStepRef.current = null;
            modalActiveRef.current = true;
            setModalText(MAP_SCENE_EPILOGUE_TEXT);
            setModalIsConclusion(true);

            const startY = Math.min(
              MODAL_Y_LIMIT,
              Math.max(-MODAL_Y_LIMIT, MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
            );
            modalYRef.current = startY;
            setModalTransition("none");
            setModalY(startY);
          }

          return;
        }

        if (
          steps[next]?.scene.sceneType === SceneTypeEnum.MapMorph &&
          steps[current]?.scene.sceneType !== SceneTypeEnum.MapMorph
        ) {
          const conclusionText = getMapMorphConclusionText(
            steps[current].scene.baseCriterion,
          );

          if (conclusionText !== null) {
            modalDirectionRef.current = 1;
            pendingNextStepRef.current = next;
            modalActiveRef.current = true;
            setModalText(conclusionText);
            setModalIsConclusion(true);

            const startY = Math.min(
              MODAL_Y_LIMIT,
              Math.max(-MODAL_Y_LIMIT, MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
            );
            modalYRef.current = startY;
            setModalTransition("none");
            setModalY(startY);
          } else {
            setCurrentStepIndex(next);
            currentStepIndexRef.current = next;
            lastStepTimeRef.current = now;
          }

          return;
        }

        if (
          steps[next]?.scene.sceneType === SceneTypeEnum.MapMorph &&
          steps[current]?.scene.sceneType === SceneTypeEnum.MapMorph
        ) {
          setCurrentStepIndex(next);
          currentStepIndexRef.current = next;
          lastStepTimeRef.current = now;
          return;
        }

        if (
          !(
            steps[next]?.isDissociated &&
            steps[next]?.scene.id === steps[current]?.scene.id
          )
        ) {
          setCurrentStepIndex(next);
          currentStepIndexRef.current = next;
          lastStepTimeRef.current = now;
          return;
        }

        modalDirectionRef.current = 1;
        pendingNextStepRef.current = next;
        modalActiveRef.current = true;
        setModalText(
          getSceneTransitionText(
            steps[next].scene.baseCriterion,
            steps[next].scene.comparisonCriterion,
          ),
        );
        setModalIsConclusion(false);

        const startY = Math.min(
          MODAL_Y_LIMIT,
          Math.max(-MODAL_Y_LIMIT, MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
        );
        modalYRef.current = startY;
        setModalTransition("none");
        setModalY(startY);
      } else {
        const current = currentStepIndexRef.current;
        const previous = Math.max(current - 1, 0);

        if (previous === current) {
          return;
        }

        if (
          steps[previous]?.scene.sceneType === SceneTypeEnum.MapMorph &&
          steps[current]?.scene.sceneType === SceneTypeEnum.MapMorph
        ) {
          setCurrentStepIndex(previous);
          currentStepIndexRef.current = previous;
          lastStepTimeRef.current = now;
          return;
        }

        if (
          steps[current]?.scene.sceneType === SceneTypeEnum.MapMorph &&
          steps[previous]?.scene.sceneType !== SceneTypeEnum.MapMorph
        ) {
          const conclusionText = getMapMorphConclusionText(
            steps[previous].scene.baseCriterion,
          );

          if (conclusionText !== null) {
            pendingForwardStepRef.current = current;
            setCurrentStepIndex(previous);
            currentStepIndexRef.current = previous;
            lastStepTimeRef.current = now;
            setModalText(conclusionText);
            setModalIsConclusion(true);
            modalDirectionRef.current = -1;
            pendingNextStepRef.current = null;
            modalActiveRef.current = true;
            modalPinnedRef.current = false;

            const startY = Math.max(
              -MODAL_Y_LIMIT,
              Math.min(MODAL_Y_LIMIT, -MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
            );
            modalYRef.current = startY;
            setModalTransition("none");
            setModalY(startY);
            return;
          }
        }

        if (
          steps[current]?.isDissociated &&
          !steps[previous]?.isDissociated &&
          steps[current]?.scene.id === steps[previous]?.scene.id
        ) {
          modalDirectionRef.current = -1;
          pendingNextStepRef.current = previous;
          modalActiveRef.current = true;
          setModalText(
            getSceneTransitionText(
              steps[current].scene.baseCriterion,
              steps[current].scene.comparisonCriterion,
            ),
          );
          setModalIsConclusion(false);

          const startY = Math.max(
            -MODAL_Y_LIMIT,
            Math.min(MODAL_Y_LIMIT, -MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
          );
          modalYRef.current = startY;
          setModalTransition("none");
          setModalY(startY);
          return;
        }

        if (steps[previous]?.scene.sceneType === SceneTypeEnum.BaseOverview) {
          const introText = getSceneTransitionText(
            steps[current].scene.baseCriterion,
            steps[current].scene.baseCriterion,
          );

          if (introText !== null) {
            pendingForwardStepRef.current = current;
            setCurrentStepIndex(previous);
            currentStepIndexRef.current = previous;
            lastStepTimeRef.current = now;
            setModalText(introText);
            setModalIsConclusion(false);
            modalDirectionRef.current = -1;
            pendingNextStepRef.current = null;
            modalActiveRef.current = true;
            modalPinnedRef.current = false;

            const startY = Math.max(
              -MODAL_Y_LIMIT,
              Math.min(MODAL_Y_LIMIT, -MODAL_Y_LIMIT - e.deltaY * MODAL_SENSITIVITY),
            );
            modalYRef.current = startY;
            setModalTransition("none");
            setModalY(startY);
            return;
          }
        }

        if (modalTimerRef.current) {
          clearTimeout(modalTimerRef.current);
        }

        modalActiveRef.current = false;
        modalPinnedRef.current = false;
        modalYRef.current = MODAL_Y_LIMIT;
        setModalTransition("none");
        setModalY(MODAL_Y_LIMIT);
        setModalText(null);
        setCurrentStepIndex(previous);
        currentStepIndexRef.current = previous;
        lastStepTimeRef.current = now;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
    };
  }, [selectedSortCriterion, steps]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") {
        return;
      }

      e.preventDefault();

      const now = Date.now();
      if (now - lastStepTimeRef.current < STEP_COOLDOWN_MS) {
        return;
      }

      lastStepTimeRef.current = now;
      setCurrentStepIndex((previous) =>
        e.key === "ArrowDown"
          ? Math.min(previous + 1, steps.length - 1)
          : Math.max(previous - 1, 0),
      );
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [steps.length]);

  const onStepIndicatorChange = useCallback((index: number) => {
    if (modalTimerRef.current) {
      clearTimeout(modalTimerRef.current);
    }

    modalActiveRef.current = false;
    modalPinnedRef.current = false;
    modalYRef.current = MODAL_Y_LIMIT;
    setModalTransition("none");
    setModalY(MODAL_Y_LIMIT);
    setModalText(null);
    pendingInitialTransitionRef.current = false;
    setCurrentStepIndex(index);
    currentStepIndexRef.current = index;
    lastStepTimeRef.current = Date.now();
  }, []);

  return {
    currentStepIndex,
    setCurrentStepIndex,
    onStepIndicatorChange,
    modalY,
    modalTransition,
    modalText,
    modalIsConclusion,
  };
};
