"use client";

import { GroupInsightInterface } from "@/services/hover-insight-service";

interface HoverInsightBubblePropsInterface {
  insight: GroupInsightInterface;
}

function getFrenchCriterionPrefix(criterionLabel: string): string {
  const lower = criterionLabel.toLowerCase();
  const apostrophes = new Set(["artiste", "abonnement", "artiste", "age"]);
  if (apostrophes.has(lower)) return `pour l'${lower}`;
  const feminine = new Set(["plateforme"]);
  if (feminine.has(lower)) return `pour la ${lower}`;
  const plural = new Set(["chansons aimées"]);
  if (plural.has(lower)) return `pour les ${lower}`;
  return `pour le ${lower}`;
}


export function HoverInsightBubble({ insight }: HoverInsightBubblePropsInterface) {
  const loweredGroupCriterion = insight.groupCriterionLabel.toLowerCase();
  const groupContextPrefix = getFrenchCriterionPrefix(insight.groupCriterionLabel);
  const groupContextSuffix = loweredGroupCriterion === "age" ? " ans" : "";
  const categorySectionTitle = `${insight.categoryCriterionLabel} ${groupContextPrefix} ${insight.groupLabel}${groupContextSuffix}`;
  const groupMetricLabel = loweredGroupCriterion === "age"
    ? `${insight.groupLabel} ans`
    : insight.groupLabel;
  const roundedAverage = Math.round(insight.averageRowCount);
  const isAboveAverage = insight.groupRowCount >= roundedAverage;
  const groupCardClass = isAboveAverage
    ? "rounded-lg bg-emerald-50/85 border border-emerald-200 px-2.5 py-1.5"
    : "rounded-lg bg-rose-50/85 border border-rose-200 px-2.5 py-1.5";

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-sky-200/70 bg-white/97 p-4 shadow-lg backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-600">
          {insight.groupCriterionLabel} · {insight.groupLabel}
        </span>
      </div>

      {!insight.isComparative && (
        <div className="mt-1 border-t border-slate-200/90 pt-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={groupCardClass}>
              <p className="text-[11px] uppercase tracking-wide text-slate-500">{groupMetricLabel}</p>
              <p className="text-sm font-semibold text-slate-900">
                {insight.groupRowCount.toLocaleString()} utilisateurs
              </p>
            </div>
            <div className="rounded-lg bg-slate-100/85 border border-slate-200 px-2.5 py-1.5">
              <p className="text-[11px] uppercase tracking-wide text-slate-500">Moyenne</p>
              <p className="text-sm font-semibold text-slate-800">
                {roundedAverage.toLocaleString()} utilisateurs
              </p>
            </div>
          </div>
        </div>
      )}

      {insight.isComparative && insight.topCategories.length > 0 && (
        <div className="mt-1 flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {categorySectionTitle}
          </span>
          <div className="flex flex-col gap-1">
            {insight.topCategories.map((cat) => (
              <div key={cat.categoryKey} className="flex items-center gap-2">
                <span className="w-20 shrink-0 truncate text-[11px] text-slate-600">
                  {cat.categoryLabel}
                </span>
                <div className="flex-1 rounded-full bg-slate-100 h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-400"
                    style={{ width: `${Math.round(cat.share * 100)}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[11px] font-medium text-slate-500">
                  {Math.round(cat.share * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
