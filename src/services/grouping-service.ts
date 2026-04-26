import { descending, rollup } from "d3-array";
import { scaleOrdinal } from "d3-scale";
import {
  AGE_BUCKETS,
  COLOR_PALETTE,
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
import {
  AggregationPresetEnum,
  SortCriterionEnum,
  SubscriptionTypeEnum,
} from "@/domain/enums";
import {
  GroupCountInterface,
  ListenerRecordInterface,
  RangeBucketInterface,
} from "@/domain/interfaces";
import { aggregationPresetToNumber } from "@/services/enum-service";

const resolveRangeBucket = (
  value: number,
  buckets: RangeBucketInterface[],
): RangeBucketInterface => {
  const matchingBucket = buckets.find((bucket: RangeBucketInterface): boolean => {
    return value >= bucket.min && value <= bucket.max;
  });

  if (matchingBucket) {
    return matchingBucket;
  }

  return buckets[buckets.length - 1];
};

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

const QUANTITATIVE_CRITERION_BUCKET_LABELS = new Map<SortCriterionEnum, string[]>([
  [SortCriterionEnum.Age, AGE_BUCKETS.map((b) => b.label)],
  [SortCriterionEnum.SongsLiked, SONGS_LIKED_BUCKETS.map((b) => b.label)],
  [SortCriterionEnum.DiscoverEngagement, DISCOVER_ENGAGEMENT_BUCKETS.map((b) => b.label)],
  [SortCriterionEnum.RepeatSongRate, REPEAT_SONG_RATE_BUCKETS.map((b) => b.label)],
  [SortCriterionEnum.ScreenTime, MINUTES_BUCKETS.map((b) => b.label)],
]);

const resolveSubscriptionLabel = (value: string): string => {
  if (value === SubscriptionTypeEnum.Premium) {
    return SUBSCRIPTION_DISPLAY_LABELS[SubscriptionTypeEnum.Premium];
  }

  if (value === SubscriptionTypeEnum.Free) {
    return SUBSCRIPTION_DISPLAY_LABELS[SubscriptionTypeEnum.Free];
  }

  return value;
};

const resolveGroupLabel = (
  record: ListenerRecordInterface,
  sortCriterion: SortCriterionEnum,
): string => {
  if (sortCriterion === SortCriterionEnum.Artist) {
    return record.mostPlayedArtist;
  }

  if (sortCriterion === SortCriterionEnum.Age) {
    return resolveRangeBucket(record.age, AGE_BUCKETS).label;
  }

  if (sortCriterion === SortCriterionEnum.Platform) {
    return record.streamingPlatform;
  }

  if (sortCriterion === SortCriterionEnum.SubscriptionType) {
    return resolveSubscriptionLabel(record.subscriptionType);
  }

  if (sortCriterion === SortCriterionEnum.Genre) {
    return GENRE_DISPLAY_LABELS[record.topGenre] ?? record.topGenre;
  }

  if (sortCriterion === SortCriterionEnum.Country) {
    return COUNTRY_DISPLAY_LABELS[record.country] ?? record.country;
  }

  if (sortCriterion === SortCriterionEnum.SongsLiked) {
    return resolveRangeBucket(record.numberOfSongsLiked, SONGS_LIKED_BUCKETS).label;
  }

  if (sortCriterion === SortCriterionEnum.ListeningTime) {
    return LISTENING_TIME_DISPLAY_LABELS[record.listeningTime] ?? record.listeningTime;
  }

  if (sortCriterion === SortCriterionEnum.DiscoverEngagement) {
    return resolveRangeBucket(record.discoverWeeklyEngagement, DISCOVER_ENGAGEMENT_BUCKETS).label;
  }

  if (sortCriterion === SortCriterionEnum.RepeatSongRate) {
    return resolveRangeBucket(record.repeatSongRate, REPEAT_SONG_RATE_BUCKETS).label;
  }

  return resolveRangeBucket(record.minutesStreamedPerDay, MINUTES_BUCKETS).label;
};

const buildOrderedGroupRows = (
  records: ListenerRecordInterface[],
  sortCriterion: SortCriterionEnum,
): Array<{ label: string; rowCount: number }> => {
  const groupedRows = rollup(
    records,
    (values: ListenerRecordInterface[]): number => values.length,
    (record: ListenerRecordInterface): string => resolveGroupLabel(record, sortCriterion),
  );

  const rows = Array.from(groupedRows.entries()).map(
    (entry: [string, number]): { label: string; rowCount: number } => {
      return {
        label: entry[0],
        rowCount: entry[1],
      };
    },
  );

  const bucketLabels = QUANTITATIVE_CRITERION_BUCKET_LABELS.get(sortCriterion);

  if (bucketLabels) {
    rows.sort((left, right): number => {
      return bucketLabels.indexOf(left.label) - bucketLabels.indexOf(right.label);
    });
  } else {
    rows.sort((left, right): number => {
      const countComparison = descending(left.rowCount, right.rowCount);
      if (countComparison !== 0) {
        return countComparison;
      }

      return left.label.localeCompare(right.label);
    });
  }

  return rows;
};

const allocatePointCounts = (
  rows: Array<{ label: string; rowCount: number }>,
  totalPoints: number,
  totalRows: number,
): Array<{ label: string; rowCount: number; pointCount: number }> => {
  const allocation = rows.map(
    (row: { label: string; rowCount: number }): {
      label: string;
      rowCount: number;
      basePointCount: number;
      fraction: number;
      pointCount: number;
    } => {
      const rawPointCount = (row.rowCount / totalRows) * totalPoints;
      const basePointCount = Math.floor(rawPointCount);
      const fraction = rawPointCount - basePointCount;

      return {
        label: row.label,
        rowCount: row.rowCount,
        basePointCount,
        fraction,
        pointCount: basePointCount,
      };
    },
  );

  const initiallyAssignedPoints = allocation.reduce(
    (sum: number, item): number => sum + item.basePointCount,
    0,
  );
  const remainingPoints = totalPoints - initiallyAssignedPoints;

  const sortedIndexes = allocation
    .map((_, index: number): number => index)
    .sort((leftIndex: number, rightIndex: number): number => {
      const left = allocation[leftIndex];
      const right = allocation[rightIndex];

      const fractionComparison = descending(left.fraction, right.fraction);
      if (fractionComparison !== 0) {
        return fractionComparison;
      }

      const rowCountComparison = descending(left.rowCount, right.rowCount);
      if (rowCountComparison !== 0) {
        return rowCountComparison;
      }

      return left.label.localeCompare(right.label);
    });

  for (let index = 0; index < remainingPoints; index += 1) {
    const allocationIndex = sortedIndexes[index];
    allocation[allocationIndex].pointCount += 1;
  }

  return allocation.map(
    (item): { label: string; rowCount: number; pointCount: number } => {
      return {
        label: item.label,
        rowCount: item.rowCount,
        pointCount: item.pointCount,
      };
    },
  );
};

export const buildGroupCounts = (
  records: ListenerRecordInterface[],
  sortCriterion: SortCriterionEnum,
  aggregationPreset: AggregationPresetEnum,
): { groups: GroupCountInterface[]; totalPoints: number } => {
  const rowsPerPoint = aggregationPresetToNumber(aggregationPreset);
  const totalRows = records.length;
  const totalPoints = Math.ceil(totalRows / rowsPerPoint);

  const orderedRows = buildOrderedGroupRows(records, sortCriterion);
  const allocatedRows = allocatePointCounts(orderedRows, totalPoints, totalRows);

  const colorScale = scaleOrdinal<string, string>()
    .domain(allocatedRows.map((row): string => row.label))
    .range(COLOR_PALETTE);

  const groups = allocatedRows.map(
    (
      row: { label: string; rowCount: number; pointCount: number },
      order: number,
    ): GroupCountInterface => {
      return {
        key: row.label,
        label: row.label,
        rowCount: row.rowCount,
        pointCount: row.pointCount,
        color: colorScale(row.label),
        order,
      };
    },
  );

  return {
    groups,
    totalPoints,
  };
};
