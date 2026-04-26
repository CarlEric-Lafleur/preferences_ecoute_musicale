import { SORT_CRITERION_LABELS } from "@/domain/constants";
import { SortCriterionEnum } from "@/domain/enums";
import { DissociatedSegmentAnnotationInterface } from "@/domain/interfaces";

export interface DissociatedInsightInterface {
  title: string;
  text: string;
  leadText: string;
  hoverText: string;
  hoverGroupLabel: string;
  hoverGroupCount: number;
  averageCount: number;
}

const THRESHOLD = 0.08;

const resolveLabels = (
  baseCriterion: SortCriterionEnum,
  comparisonCriterion: SortCriterionEnum,
): {
  groupCriterion: SortCriterionEnum;
  groupCriterionLabel: string;
  categoryCriterionLabel: string;
} => {
  const isComparative = baseCriterion !== comparisonCriterion;
  const groupCriterion = isComparative ? comparisonCriterion : baseCriterion;
  return {
    groupCriterion,
    groupCriterionLabel:
      SORT_CRITERION_LABELS[groupCriterion] ?? groupCriterion,
    categoryCriterionLabel:
      SORT_CRITERION_LABELS[baseCriterion] ?? baseCriterion,
  };
};

const formatGroupRef = (
  label: string,
  groupCriterion: SortCriterionEnum,
): string => {
  if (groupCriterion === SortCriterionEnum.Age) {
    return `le groupe d'âge ${label} ans`;
  }
  return label;
};

const formatCategoryRef = (
  baseCriterion: SortCriterionEnum,
  categoryLabel: string,
): string => {
  const phrases: Record<SortCriterionEnum, string> = {
    [SortCriterionEnum.Age]: `l'âge ${categoryLabel}`,
    [SortCriterionEnum.Artist]: `l'artiste ${categoryLabel}`,
    [SortCriterionEnum.Platform]: `la plateforme ${categoryLabel}`,
    [SortCriterionEnum.SubscriptionType]: `le type d'abonnement ${categoryLabel.toLowerCase()}`,
    [SortCriterionEnum.Genre]: `le style musical ${categoryLabel}`,
    [SortCriterionEnum.Country]: `le pays ${categoryLabel}`,
    [SortCriterionEnum.ScreenTime]: `le temps d'écran ${categoryLabel.toLowerCase()}`,
    [SortCriterionEnum.SongsLiked]: `la catégorie de chansons aimées ${categoryLabel.toLowerCase()}`,
    [SortCriterionEnum.ListeningTime]: `le moment d'écoute ${categoryLabel.toLowerCase()}`,
    [SortCriterionEnum.DiscoverEngagement]: `le taux de découverte ${categoryLabel.toLowerCase()}`,
    [SortCriterionEnum.RepeatSongRate]: `le taux de répétition ${categoryLabel.toLowerCase()}`,
  };
  return phrases[baseCriterion] ?? categoryLabel.toLowerCase();
};

const formatTopPhrase = (groupCriterion: SortCriterionEnum): string => {
  const phrases: Record<SortCriterionEnum, string> = {
    [SortCriterionEnum.Age]: "est le groupe d'âge le plus représenté",
    [SortCriterionEnum.Artist]: "est l'artiste le plus représenté",
    [SortCriterionEnum.Platform]: "est la plateforme la plus représentée",
    [SortCriterionEnum.SubscriptionType]:
      "est le type d'abonnement le plus représenté",
    [SortCriterionEnum.Genre]: "est le style musical le plus représenté",
    [SortCriterionEnum.Country]: "est le pays le plus représenté",
    [SortCriterionEnum.ScreenTime]: "est le temps d'écran le plus représenté",
    [SortCriterionEnum.SongsLiked]:
      "est la catégorie de chansons aimées la plus représentée",
    [SortCriterionEnum.ListeningTime]:
      "est le moment d'écoute le plus représenté",
    [SortCriterionEnum.DiscoverEngagement]:
      "est le taux de découverte le plus représenté",
    [SortCriterionEnum.RepeatSongRate]:
      "est le taux de répétition le plus représenté",
  };
  return phrases[groupCriterion] ?? "est le plus représenté";
};

export const buildDissociatedInsight = (
  segment: DissociatedSegmentAnnotationInterface,
  allSegments: DissociatedSegmentAnnotationInterface[],
  baseCriterion: SortCriterionEnum,
  comparisonCriterion: SortCriterionEnum,
): DissociatedInsightInterface | null => {
  const categorySegments = allSegments
    .filter((item) => item.categoryKey === segment.categoryKey)
    .sort((left, right) => right.rowCount - left.rowCount);

  if (categorySegments.length === 0) {
    return null;
  }

  const topSegment = categorySegments[0];
  const total = categorySegments.reduce((sum, item) => sum + item.rowCount, 0);
  const average = total / categorySegments.length;
  const roundedAverage = Math.round(average);
  const deltaRatio = average > 0 ? (segment.rowCount - average) / average : 0;
  const { groupCriterion, categoryCriterionLabel } = resolveLabels(
    baseCriterion,
    comparisonCriterion,
  );

  const segRef = formatGroupRef(segment.groupLabel, groupCriterion);
  const topRef = formatGroupRef(topSegment.groupLabel, groupCriterion);
  const catRef = formatCategoryRef(baseCriterion, segment.categoryLabel);

  const leadText = `Pour ${catRef}, ${topRef} ${formatTopPhrase(groupCriterion)} (${topSegment.rowCount.toLocaleString()} utilisateurs).`;
  const segRefCap = segRef.charAt(0).toUpperCase() + segRef.slice(1);

  let hoverText = "";
  if (segment.groupKey === topSegment.groupKey) {
    hoverText = `${segRefCap} est en tête pour ${catRef}.`;
  } else if (Math.abs(deltaRatio) <= THRESHOLD) {
    hoverText = `${segRefCap} se situe dans la moyenne pour ${catRef}.`;
  } else if (deltaRatio > 0) {
    hoverText = `${segRefCap} est au-dessus de la moyenne pour ${catRef}.`;
  } else {
    hoverText = `${segRefCap} est en dessous de la moyenne pour ${catRef}.`;
  }

  return {
    title: `${categoryCriterionLabel} · ${segment.categoryLabel}`,
    text: `${leadText} ${hoverText}`,
    leadText,
    hoverText,
    hoverGroupLabel: segment.groupLabel,
    hoverGroupCount: segment.rowCount,
    averageCount: roundedAverage,
  };
};
