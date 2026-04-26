import {
  AGE_BUCKETS,
  COUNTRY_DISPLAY_LABELS,
  DISCOVER_ENGAGEMENT_BUCKETS,
  GENRE_DISPLAY_LABELS,
  LISTENING_TIME_DISPLAY_LABELS,
  MINUTES_BUCKET_RANGE_END,
  MINUTES_BUCKET_RANGE_SIZE,
  MINUTES_BUCKET_RANGE_START,
  REPEAT_SONG_RATE_BUCKETS,
  SONGS_LIKED_BUCKETS,
  SUBSCRIPTION_DISPLAY_LABELS,
} from "@/domain/constants";
import { SortCriterionEnum, SubscriptionTypeEnum } from "@/domain/enums";
import { ListenerRecordInterface, RangeBucketInterface } from "@/domain/interfaces";

const buildMinutesBuckets = (): RangeBucketInterface[] => {
  const buckets: RangeBucketInterface[] = [];

  let min = MINUTES_BUCKET_RANGE_START;
  while (min <= MINUTES_BUCKET_RANGE_END) {
    const max = Math.min(min + MINUTES_BUCKET_RANGE_SIZE - 1, MINUTES_BUCKET_RANGE_END);
    buckets.push({
      key: `MINUTES_${min}_${max}`,
      label: `${min}-${max}`,
      min,
      max,
    });
    min += MINUTES_BUCKET_RANGE_SIZE;
  }

  return buckets;
};

const MINUTES_BUCKETS = buildMinutesBuckets();

const resolveRangeBucket = (
  value: number,
  buckets: RangeBucketInterface[],
): RangeBucketInterface => {
  const bucket = buckets.find((candidate: RangeBucketInterface): boolean => {
    return value >= candidate.min && value <= candidate.max;
  });

  if (bucket) {
    return bucket;
  }

  return buckets[buckets.length - 1];
};

const resolveSubscriptionLabel = (value: string): string => {
  if (value === SubscriptionTypeEnum.Premium) {
    return SUBSCRIPTION_DISPLAY_LABELS[SubscriptionTypeEnum.Premium];
  }

  if (value === SubscriptionTypeEnum.Free) {
    return SUBSCRIPTION_DISPLAY_LABELS[SubscriptionTypeEnum.Free];
  }

  return value;
};

export const resolveCriterionLabel = (
  record: ListenerRecordInterface,
  criterion: SortCriterionEnum,
): string => {
  if (criterion === SortCriterionEnum.Artist) {
    return record.mostPlayedArtist;
  }

  if (criterion === SortCriterionEnum.Age) {
    return resolveRangeBucket(record.age, AGE_BUCKETS).label;
  }

  if (criterion === SortCriterionEnum.Platform) {
    return record.streamingPlatform;
  }

  if (criterion === SortCriterionEnum.SubscriptionType) {
    return resolveSubscriptionLabel(record.subscriptionType);
  }

  if (criterion === SortCriterionEnum.Genre) {
    return GENRE_DISPLAY_LABELS[record.topGenre] ?? record.topGenre;
  }

  if (criterion === SortCriterionEnum.Country) {
    return COUNTRY_DISPLAY_LABELS[record.country] ?? record.country;
  }

  if (criterion === SortCriterionEnum.SongsLiked) {
    return resolveRangeBucket(record.numberOfSongsLiked, SONGS_LIKED_BUCKETS).label;
  }

  if (criterion === SortCriterionEnum.ListeningTime) {
    return LISTENING_TIME_DISPLAY_LABELS[record.listeningTime] ?? record.listeningTime;
  }

  if (criterion === SortCriterionEnum.DiscoverEngagement) {
    return resolveRangeBucket(record.discoverWeeklyEngagement, DISCOVER_ENGAGEMENT_BUCKETS).label;
  }

  if (criterion === SortCriterionEnum.RepeatSongRate) {
    return resolveRangeBucket(record.repeatSongRate, REPEAT_SONG_RATE_BUCKETS).label;
  }

  return resolveRangeBucket(record.minutesStreamedPerDay, MINUTES_BUCKETS).label;
};

export const resolveOrderedComparatorLabels = (
  comparatorCounts: Map<string, number>,
  criterion: SortCriterionEnum,
): string[] => {
  if (criterion === SortCriterionEnum.Age) {
    return AGE_BUCKETS.map((bucket: RangeBucketInterface): string => bucket.label).filter(
      (label: string): boolean => comparatorCounts.has(label),
    );
  }

  if (criterion === SortCriterionEnum.ScreenTime) {
    return MINUTES_BUCKETS.map((bucket: RangeBucketInterface): string => bucket.label).filter(
      (label: string): boolean => comparatorCounts.has(label),
    );
  }

  if (criterion === SortCriterionEnum.SongsLiked) {
    return SONGS_LIKED_BUCKETS.map((bucket: RangeBucketInterface): string => bucket.label).filter(
      (label: string): boolean => comparatorCounts.has(label),
    );
  }

  if (criterion === SortCriterionEnum.DiscoverEngagement) {
    return DISCOVER_ENGAGEMENT_BUCKETS.map((bucket: RangeBucketInterface): string => bucket.label).filter(
      (label: string): boolean => comparatorCounts.has(label),
    );
  }

  if (criterion === SortCriterionEnum.RepeatSongRate) {
    return REPEAT_SONG_RATE_BUCKETS.map((bucket: RangeBucketInterface): string => bucket.label).filter(
      (label: string): boolean => comparatorCounts.has(label),
    );
  }

  const labels = Array.from(comparatorCounts.keys());
  labels.sort((left: string, right: string): number => {
    const leftCount = comparatorCounts.get(left) ?? 0;
    const rightCount = comparatorCounts.get(right) ?? 0;

    if (leftCount !== rightCount) {
      return rightCount - leftCount;
    }

    return left.localeCompare(right);
  });

  return labels;
};
