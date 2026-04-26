import {
  AggregationPresetEnum,
  DataLoadStatusEnum,
  DatasetColumnEnum,
  SceneTypeEnum,
  SortCriterionEnum,
} from "@/domain/enums";

export interface RawCsvRowInterface {
  [DatasetColumnEnum.UserId]: string;
  [DatasetColumnEnum.Age]: string;
  [DatasetColumnEnum.Country]: string;
  [DatasetColumnEnum.StreamingPlatform]: string;
  [DatasetColumnEnum.TopGenre]: string;
  [DatasetColumnEnum.MinutesStreamedPerDay]: string;
  [DatasetColumnEnum.NumberOfSongsLiked]: string;
  [DatasetColumnEnum.MostPlayedArtist]: string;
  [DatasetColumnEnum.SubscriptionType]: string;
  [DatasetColumnEnum.ListeningTime]: string;
  [DatasetColumnEnum.DiscoverWeeklyEngagement]: string;
  [DatasetColumnEnum.RepeatSongRate]: string;
}

export interface ListenerRecordInterface {
  userId: string;
  age: number;
  country: string;
  streamingPlatform: string;
  topGenre: string;
  minutesStreamedPerDay: number;
  numberOfSongsLiked: number;
  mostPlayedArtist: string;
  subscriptionType: string;
  listeningTime: string;
  discoverWeeklyEngagement: number;
  repeatSongRate: number;
}

export interface GroupCountInterface {
  key: string;
  label: string;
  rowCount: number;
  pointCount: number;
  color: string;
  order: number;
}

export interface GroupBucketInterface {
  key: string;
  label: string;
  rowCount: number;
  pointCount: number;
  color: string;
  order: number;
  x: number;
  y: number;
  width: number;
  height: number;
  columnCount: number;
}

export interface RangeBucketInterface {
  key: string;
  label: string;
  min: number;
  max: number;
}

export interface LegendItemInterface {
  key: string;
  label: string;
  color: string;
}

export interface PointNodeInterface {
  id: string;
  groupKey: string;
  groupLabel: string;
  categoryKey?: string;
  categoryLabel?: string;
  color: string;
  x: number;
  y: number;
  diameter: number;
}

export interface DissociatedSegmentAnnotationInterface {
  key: string;
  groupKey: string;
  groupLabel: string;
  categoryKey: string;
  categoryLabel: string;
  color: string;
  rowCount: number;
  pointCount: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DissociatedCategoryTotalAnnotationInterface {
  key: string;
  categoryKey: string;
  categoryLabel: string;
  color: string;
  rowCount: number;
  pointCount: number;
  x: number;
  y: number;
}

export interface MapCountryBubbleInterface {
  countryKey: string;
  countryLabel: string;
  listenerCount: number;
  meanMinutesStreamedPerDay: number;
  x: number;
  y: number;
  radius: number;
}

export interface MapMorphOverlayInterface {
  countryBubbles: MapCountryBubbleInterface[];
  minimumMinutes: number;
  maximumMinutes: number;
  visibleCountryCount: number;
}

export interface SelectOptionInterface {
  value: string;
  label: string;
}

export interface VisualizationStateInterface {
  selectedSortCriterion: SortCriterionEnum;
  selectedAggregationPreset: AggregationPresetEnum;
  totalRows: number;
  totalPoints: number;
  groups: GroupBucketInterface[];
  points: PointNodeInterface[];
  dissociatedSegments?: DissociatedSegmentAnnotationInterface[];
  dissociatedCategoryTotals?: DissociatedCategoryTotalAnnotationInterface[];
  mapMorphOverlay?: MapMorphOverlayInterface;
  canvasWidth: number;
  canvasHeight: number;
}

export interface DataLoadStateInterface {
  status: DataLoadStatusEnum;
  records: ListenerRecordInterface[];
  errorMessage: string;
}

export interface ScrollSceneInterface {
  id: string;
  index: number;
  sceneType: SceneTypeEnum;
  baseCriterion: SortCriterionEnum;
  comparisonCriterion: SortCriterionEnum;
  title: string;
  visualizationState: VisualizationStateInterface;
  hoverVisualizationState?: VisualizationStateInterface;
}

export interface ScrollSceneBundleInterface {
  scenes: ScrollSceneInterface[];
  legendItems: LegendItemInterface[];
}

export interface StepDescriptorInterface {
  scene: ScrollSceneInterface;
  isDissociated: boolean;
}
