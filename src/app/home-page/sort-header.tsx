import { ChangeEvent } from "react";
import { SORT_CRITERION_OPTIONS, UI_TEXTS } from "@/domain/constants";
import { SortCriterionEnum, UiTextKeyEnum } from "@/domain/enums";
import { SelectOptionInterface } from "@/domain/interfaces";
import { toSortCriterionEnum } from "@/services/enum-service";

interface SortHeaderPropsInterface {
  selectedSortCriterion: SortCriterionEnum;
  onSortCriterionChange: (criterion: SortCriterionEnum) => void;
  onResetStep: () => void;
}

export function SortHeader({
  selectedSortCriterion,
  onSortCriterionChange,
  onResetStep,
}: SortHeaderPropsInterface) {
  return (
    <header className="shrink-0 border-b border-white/70 bg-white/85 backdrop-blur-xl z-20">
      <div className="mx-auto flex max-w-[1760px] flex-col gap-3 px-6 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            {UI_TEXTS[UiTextKeyEnum.PageTitle]}
          </h1>
        </div>

        <div
          id="tutorial-anchor"
          className="flex flex-col gap-3 rounded-[24px] border border-slate-200/80 bg-white/90 p-3 shadow-sm sm:flex-row"
        >
          <div className="space-y-1">
            <label
              htmlFor="sort-select"
              className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500"
            >
              {UI_TEXTS[UiTextKeyEnum.SortByLabel]}
            </label>
            <select
              id="sort-select"
              className="min-w-[220px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 outline-none transition focus:border-sky-400"
              value={selectedSortCriterion}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                onSortCriterionChange(toSortCriterionEnum(e.target.value));
                onResetStep();
              }}
            >
              {SORT_CRITERION_OPTIONS.map((option: SelectOptionInterface) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
