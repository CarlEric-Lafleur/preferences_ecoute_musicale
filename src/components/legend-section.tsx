import { LEGEND_MARKER_DIAMETER } from "@/domain/constants";
import { LegendItemInterface } from "@/domain/interfaces";

interface LegendPropsInterface {
  title: string;
  items: LegendItemInterface[];
}

export function Legend(props: LegendPropsInterface) {
  return (
    <div className="w-full flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        {props.title}
      </span>
      {props.items.map((item: LegendItemInterface) => (
        <span
          key={item.key}
          className="flex items-center gap-2 text-sm text-neutral-700"
        >
          <span
            className="inline-block shrink-0 rounded-full"
            style={{
              width: LEGEND_MARKER_DIAMETER,
              height: LEGEND_MARKER_DIAMETER,
              backgroundColor: item.color,
            }}
          />
          <span>{item.label}</span>
        </span>
      ))}
      <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-400">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-400 shrink-0" />
        <span>
          <span className="font-semibold">1 point</span> ={" "}
          <span className="font-semibold">10 personnes</span>
        </span>
      </span>
    </div>
  );
}
