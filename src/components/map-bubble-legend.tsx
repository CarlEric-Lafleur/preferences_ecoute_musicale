import { MapCountryBubbleInterface } from "@/domain/interfaces";
import { useMemo } from "react";

interface MapBubbleLegendPropsInterface {
  countryBubbles: MapCountryBubbleInterface[];
  bubbleScale: number;
}

interface BubbleLegendItemInterface {
  label: string;
  radius: number;
}

const formatMinutesLabel = (value: number): string => {
  return `${Math.round(value)} min/j`;
};

export function MapBubbleLegend(props: MapBubbleLegendPropsInterface) {
  const legendItems = useMemo((): BubbleLegendItemInterface[] => {
    const sorted = [...props.countryBubbles].sort(
      (a, b) => a.radius - b.radius,
    );
    if (sorted.length === 0) return [];
    const small = sorted[0];
    const large = sorted[sorted.length - 1];
    const mid = sorted[Math.floor(sorted.length / 2)];
    return [small, mid, large].map((bubble) => ({
      label: formatMinutesLabel(bubble.meanMinutesStreamedPerDay),
      radius: bubble.radius,
    }));
  }, [props.countryBubbles]);

  return (
    <div className="self-start rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        Légende carte
      </div>
      <div className="mt-2 text-[11px] text-slate-500">
        Aire du cercle proportionnelle aux minutes
      </div>
      <div className="mt-3 flex items-end gap-5">
        {legendItems.map((item: BubbleLegendItemInterface, index: number) => (
          <div
            key={`${item.label}_${index}`}
            className="flex flex-col items-center gap-2"
          >
            <span
              className="block rounded-full border border-sky-700/50 bg-sky-300/35"
              style={{
                width: item.radius * 2 * props.bubbleScale,
                height: item.radius * 2 * props.bubbleScale,
              }}
            />
            <span className="text-[11px] font-medium text-slate-700">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
