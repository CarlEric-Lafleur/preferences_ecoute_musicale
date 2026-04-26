"use client";

import { PointerEvent, useEffect, useRef, useState } from "react";
import { SceneTypeEnum } from "@/domain/enums";

const COLLAPSED_SIZE = 40;
const EXPANDED_WIDTH = 320;
const EXPANDED_HEIGHT = 252;
const VIEWPORT_MARGIN = 12;
const DRAG_THRESHOLD = 4;
const TUTORIAL_GAP = 10;
const TUTORIAL_ANCHOR_ID = "tutorial-anchor";

const TUTORIAL_STEPS = [
  {
    title: "Choisir un regroupement",
    description:
      "Utilise le menu en haut à droite pour trier les points selon une variable comme le style musical, le pays ou le type d'abonnement.",
  },
  {
    title: "Faire défiler les scènes",
    description:
      "Scrolle pour avancer dans les scènes et comparer la répartition initiale avec d'autres variables une à une.",
  },
  {
    title: "Comparer deux lectures",
    description:
      "Chaque comparaison présente d'abord une vue normale, puis une vue dissociée pour mieux repérer les écarts entre groupes.",
  },
] as const;

interface DraggableHelloDotPropsInterface {
  sceneType?: SceneTypeEnum;
  isDissociated?: boolean;
  isLastStep?: boolean;
}

const getContextualHint = (
  sceneType: SceneTypeEnum | undefined,
  isDissociated: boolean,
  isLastStep: boolean,
): string | null => {
  if (isLastStep) {
    return "Tu as parcouru toutes les scènes. Utilise le menu pour explorer une autre variable !";
  }

  switch (sceneType) {
    case SceneTypeEnum.BaseOverview:
      return "Défile pour commencer à comparer cette répartition avec d'autres variables.";
    case SceneTypeEnum.Comparative:
      return isDissociated
        ? "Survole les segments pour afficher un comparatif avec la moyenne (segment survolé vs moyenne)."
        : "Survole les groupes pour comparer la proportion de chaque élément de la variable sélectionnée.";
    case SceneTypeEnum.MapMorph:
      return "Continue de défiler pour faire apparaître plus de pays sur la carte.";
    default:
      return null;
  }
};

interface PositionInterface {
  x: number;
  y: number;
}

const clamp = (value: number, minValue: number, maxValue: number): number => {
  return Math.min(Math.max(value, minValue), maxValue);
};

const getMaxX = (elementWidth: number): number => {
  if (typeof window === "undefined") return VIEWPORT_MARGIN;
  return Math.max(
    VIEWPORT_MARGIN,
    window.innerWidth - elementWidth - VIEWPORT_MARGIN,
  );
};

const getMaxY = (elementHeight: number): number => {
  if (typeof window === "undefined") return VIEWPORT_MARGIN;
  return Math.max(
    VIEWPORT_MARGIN,
    window.innerHeight - elementHeight - VIEWPORT_MARGIN,
  );
};

const getAnchoredExpandedPosition = (): PositionInterface => {
  if (typeof window === "undefined") {
    return { x: 24, y: 96 };
  }

  const anchorElement = document.getElementById(TUTORIAL_ANCHOR_ID);

  if (!anchorElement) {
    return {
      x: clamp(
        window.innerWidth - EXPANDED_WIDTH - 24,
        VIEWPORT_MARGIN,
        getMaxX(EXPANDED_WIDTH),
      ),
      y: clamp(96, VIEWPORT_MARGIN, getMaxY(EXPANDED_HEIGHT)),
    };
  }

  const anchorBounds = anchorElement.getBoundingClientRect();

  return {
    x: clamp(
      anchorBounds.right - EXPANDED_WIDTH,
      VIEWPORT_MARGIN,
      getMaxX(EXPANDED_WIDTH),
    ),
    y: clamp(
      anchorBounds.bottom + TUTORIAL_GAP,
      VIEWPORT_MARGIN,
      getMaxY(EXPANDED_HEIGHT),
    ),
  };
};

export function DraggableHelloDot({
  sceneType,
  isDissociated = false,
  isLastStep = false,
}: DraggableHelloDotPropsInterface) {
  const collapsedButtonRef = useRef<HTMLButtonElement | null>(null);
  const expandedPanelRef = useRef<HTMLElement | null>(null);
  const hasAnchoredInitiallyRef = useRef(false);
  const hasBeenDraggedRef = useRef(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [position, setPosition] = useState<PositionInterface>(() => {
    return getAnchoredExpandedPosition();
  });

  const [dragStartPosition, setDragStartPosition] = useState<PositionInterface>(
    { x: 0, y: 0 },
  );
  const [pointerStart, setPointerStart] = useState<PositionInterface>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [movedDuringDrag, setMovedDuringDrag] = useState(false);

  const currentWidth = isExpanded ? EXPANDED_WIDTH : COLLAPSED_SIZE;
  const currentHeight = isExpanded ? EXPANDED_HEIGHT : COLLAPSED_SIZE;

  useEffect(() => {
    if (hasAnchoredInitiallyRef.current) {
      return;
    }

    const animationFrameId = window.requestAnimationFrame(() => {
      hasAnchoredInitiallyRef.current = true;
      setPosition(getAnchoredExpandedPosition());
    });

    return () => window.cancelAnimationFrame(animationFrameId);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onResize = () => {
      if (isExpanded && !hasBeenDraggedRef.current) {
        setPosition(getAnchoredExpandedPosition());
        return;
      }

      setPosition((current) => ({
        x: clamp(current.x, VIEWPORT_MARGIN, getMaxX(currentWidth)),
        y: clamp(current.y, VIEWPORT_MARGIN, getMaxY(currentHeight)),
      }));
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [currentWidth, currentHeight, isExpanded]);

  useEffect(() => {
    const floatingElement = isExpanded
      ? expandedPanelRef.current
      : collapsedButtonRef.current;

    if (!floatingElement) {
      return;
    }

    floatingElement.style.left = `${position.x}px`;
    floatingElement.style.top = `${position.y}px`;
  }, [isExpanded, position]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    setIsDragging(true);
    setMovedDuringDrag(false);
    setDragStartPosition(position);
    setPointerStart({ x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!isDragging) return;

    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;

    if (
      Math.abs(deltaX) > DRAG_THRESHOLD ||
      Math.abs(deltaY) > DRAG_THRESHOLD
    ) {
      setMovedDuringDrag(true);
    }

    const maxX = getMaxX(currentWidth);
    const maxY = getMaxY(currentHeight);

    setPosition({
      x: clamp(dragStartPosition.x + deltaX, VIEWPORT_MARGIN, maxX),
      y: clamp(dragStartPosition.y + deltaY, VIEWPORT_MARGIN, maxY),
    });
  };

  const endDragging = (
    event: PointerEvent<HTMLElement>,
    shouldToggleExpanded: boolean,
  ) => {
    if (!isDragging) return;

    setIsDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);

    if (movedDuringDrag) {
      hasBeenDraggedRef.current = true;
    }

    if (!movedDuringDrag && shouldToggleExpanded) {
      setIsExpanded(true);
    }
  };

  const onCollapsedPointerUp = (event: PointerEvent<HTMLElement>) => {
    endDragging(event, true);
  };

  const onExpandedPointerUp = (event: PointerEvent<HTMLElement>) => {
    endDragging(event, false);
  };

  const toggleExpanded = (): void => {
    setIsExpanded((current) => {
      const nextExpanded = !current;
      const nextWidth = nextExpanded ? EXPANDED_WIDTH : COLLAPSED_SIZE;
      const nextHeight = nextExpanded ? EXPANDED_HEIGHT : COLLAPSED_SIZE;

      setPosition((currentPosition) => ({
        x: clamp(currentPosition.x, VIEWPORT_MARGIN, getMaxX(nextWidth)),
        y: clamp(currentPosition.y, VIEWPORT_MARGIN, getMaxY(nextHeight)),
      }));

      return nextExpanded;
    });
  };

  if (!isExpanded) {
    return (
      <button
        ref={collapsedButtonRef}
        type="button"
        aria-label="Ouvrir le tutoriel"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onCollapsedPointerUp}
        className="fixed z-40 flex h-10 w-10 items-center justify-center rounded-full border border-sky-200 bg-white text-sky-700 shadow-lg shadow-slate-900/10 transition-colors duration-200 ease-out select-none touch-none hover:bg-sky-50"
      >
        <span className="text-base font-bold">?</span>
      </button>
    );
  }

  return (
    <aside
      ref={expandedPanelRef}
      className="fixed z-40 w-[320px] min-h-[252px] overflow-hidden rounded-[24px] border border-slate-200 bg-white/95 text-slate-800 shadow-xl shadow-slate-900/10 backdrop-blur-sm"
      aria-label="Tutoriel de navigation"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3">
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onExpandedPointerUp}
          className="flex-1 cursor-grab select-none touch-none active:cursor-grabbing"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-600">
            Guide rapide
          </p>
          <h2 className="mt-1 text-sm font-semibold text-slate-900">
            Comment lire la visualisation
          </h2>
        </div>

        <button
          type="button"
          aria-label="Réduire le tutoriel"
          onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
            event.stopPropagation();
          }}
          onClick={toggleExpanded}
          className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-base font-semibold leading-none text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
        >
          ×
        </button>
      </div>

      {getContextualHint(sceneType, isDissociated, isLastStep) && (
        <div className="mx-4 mt-4 flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 px-3 py-2.5">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-sky-600">
            Astuce&nbsp;:
          </span>
          <p className="text-sm font-medium leading-5 text-sky-900">
            {getContextualHint(sceneType, isDissociated, isLastStep)}
          </p>
        </div>
      )}

      <div className="space-y-3 px-4 py-4">
        {sceneType !== SceneTypeEnum.MapMorph &&
          TUTORIAL_STEPS.map((step, index) => (
            <div
              key={step.title}
              className="flex gap-3 rounded-2xl bg-slate-50 px-3 py-2.5"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                {index + 1}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {step.title}
                </p>
                <p className="mt-0.5 text-sm leading-5 text-slate-600">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
      </div>
    </aside>
  );
}
