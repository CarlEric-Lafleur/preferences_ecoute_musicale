import { MAP_SCENE_EPILOGUE_TEXT } from "@/domain/scene-transition-texts";

interface SceneTransitionModalPropsInterface {
  modalText: string;
  modalY: number;
  modalTransition: string;
  modalIsConclusion: boolean;
}

export function SceneTransitionModal({
  modalText,
  modalY,
  modalTransition,
  modalIsConclusion,
}: SceneTransitionModalPropsInterface) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pointer-events-none px-4 pt-6"
      style={{
        visibility: Math.abs(modalY) >= 108 ? "hidden" : "visible",
      }}
    >
      <div
        className="pointer-events-auto w-full max-w-md rounded-lg border border-slate-200 bg-white px-8 py-7 shadow-2xl"
        style={{
          transform: `translateY(${modalY}vh)`,
          transition: modalTransition,
        }}
      >
        {modalIsConclusion && (
          <p className="text-base font-bold text-slate-800 mb-3">
            {modalText === MAP_SCENE_EPILOGUE_TEXT
              ? "Analyse géographique"
              : "Conclusion"}
          </p>
        )}
        <p
          className="text-base text-slate-700 whitespace-pre-line"
          dangerouslySetInnerHTML={{ __html: modalText }}
        />
      </div>
    </div>
  );
}
