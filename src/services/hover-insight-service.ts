import { SortCriterionEnum } from "@/domain/enums";
import {
  GroupBucketInterface,
  PointNodeInterface,
  VisualizationStateInterface,
} from "@/domain/interfaces";
import { SORT_CRITERION_LABELS } from "@/domain/constants";

interface CategoryShareInterface {
  categoryKey: string;
  categoryLabel: string;
  share: number;
  count: number;
}

export interface GroupInsightInterface {
  groupLabel: string;
  groupRowCount: number;
  totalRowCount: number;
  shareOfTotal: number;
  averageRowCount: number;
  isComparative: boolean;
  topCategories: CategoryShareInterface[];
  topCategoriesRest: CategoryShareInterface[];
  standoutCategories: StandoutCategoryInterface[];
  groupCriterionLabel: string;
  categoryCriterionLabel: string;
  svgX: number;
  svgWidth: number;
  svgCanvasWidth: number;
}

interface StandoutCategoryInterface {
  categoryLabel: string;
  groupShare: number;
  restShare: number;
  delta: number;
}

export const computeGroupInsight = (
  state: VisualizationStateInterface,
  hoveredGroupKey: string,
  baseCriterion: SortCriterionEnum,
  comparisonCriterion: SortCriterionEnum,
): GroupInsightInterface | null => {
  const { points, groups } = state;

  const hoveredGroup = groups.find((g: GroupBucketInterface) => g.key === hoveredGroupKey);
  if (!hoveredGroup) return null;

  const groupPoints = points.filter((p: PointNodeInterface) => p.groupKey === hoveredGroupKey);
  const restPoints = points.filter((p: PointNodeInterface) => p.groupKey !== hoveredGroupKey);

  const totalRowCount = groups.reduce((sum: number, g: GroupBucketInterface) => sum + g.rowCount, 0);
  const averageRowCount = groups.length > 0 ? totalRowCount / groups.length : 0;

  const buildCategoryDistribution = (pts: PointNodeInterface[]): Map<string, { label: string; count: number }> => {
    const map = new Map<string, { label: string; count: number }>();
    for (const pt of pts) {
      if (!pt.categoryKey || !pt.categoryLabel) continue;
      const existing = map.get(pt.categoryKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(pt.categoryKey, { label: pt.categoryLabel, count: 1 });
      }
    }
    return map;
  };

  const groupDist = buildCategoryDistribution(groupPoints);
  const restDist = buildCategoryDistribution(restPoints);

  const toSortedShares = (
    dist: Map<string, { label: string; count: number }>,
    total: number,
  ): CategoryShareInterface[] => {
    return Array.from(dist.entries())
      .map(([key, { label, count }]) => ({
        categoryKey: key,
        categoryLabel: label,
        share: total > 0 ? count / total : 0,
        count,
      }))
      .sort((a, b) => b.share - a.share);
  };

  const groupShares = toSortedShares(groupDist, groupPoints.length);
  const restShares = toSortedShares(restDist, restPoints.length);

  const allKeys = new Set([
    ...Array.from(groupDist.keys()),
    ...Array.from(restDist.keys()),
  ]);

  const standouts: StandoutCategoryInterface[] = [];
  allKeys.forEach((key) => {
    const groupEntry = groupDist.get(key);
    const restEntry = restDist.get(key);
    const groupShare = groupPoints.length > 0 ? (groupEntry?.count ?? 0) / groupPoints.length : 0;
    const restShare = restPoints.length > 0 ? (restEntry?.count ?? 0) / restPoints.length : 0;
    const delta = groupShare - restShare;
    const label = groupEntry?.label ?? restEntry?.label ?? key;
    standouts.push({ categoryLabel: label, groupShare, restShare, delta });
  });

  standouts.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const topStandouts = standouts.slice(0, 3);

  const isComparative = baseCriterion !== comparisonCriterion;

  return {
    groupLabel: hoveredGroup.label,
    groupRowCount: hoveredGroup.rowCount,
    totalRowCount,
    shareOfTotal: totalRowCount > 0 ? hoveredGroup.rowCount / totalRowCount : 0,
    averageRowCount,
    isComparative,
    topCategories: groupShares,
    topCategoriesRest: restShares,
    standoutCategories: topStandouts,
    groupCriterionLabel: SORT_CRITERION_LABELS[isComparative ? comparisonCriterion : baseCriterion] ?? baseCriterion,
    categoryCriterionLabel: SORT_CRITERION_LABELS[baseCriterion] ?? baseCriterion,
    svgX: hoveredGroup.x,
    svgWidth: hoveredGroup.width,
    svgCanvasWidth: state.canvasWidth,
  };
};
