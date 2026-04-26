import Papa, { ParseResult } from "papaparse";
import { DATASET_PUBLIC_PATH } from "@/domain/constants";
import { DatasetColumnEnum } from "@/domain/enums";
import { ListenerRecordInterface, RawCsvRowInterface } from "@/domain/interfaces";

const REQUIRED_COLUMNS: DatasetColumnEnum[] = [
  DatasetColumnEnum.UserId,
  DatasetColumnEnum.Age,
  DatasetColumnEnum.Country,
  DatasetColumnEnum.StreamingPlatform,
  DatasetColumnEnum.TopGenre,
  DatasetColumnEnum.MinutesStreamedPerDay,
  DatasetColumnEnum.NumberOfSongsLiked,
  DatasetColumnEnum.MostPlayedArtist,
  DatasetColumnEnum.SubscriptionType,
  DatasetColumnEnum.ListeningTime,
  DatasetColumnEnum.DiscoverWeeklyEngagement,
  DatasetColumnEnum.RepeatSongRate,
];

const isRawCsvRowValid = (row: RawCsvRowInterface): boolean => {
  return REQUIRED_COLUMNS.every((column: DatasetColumnEnum): boolean => {
    const value = row[column];
    return value !== undefined && value !== null && value.trim().length > 0;
  });
};

const toNumber = (value: string): number => {
  return Number(value);
};

const normalizeRow = (row: RawCsvRowInterface): ListenerRecordInterface => {
  return {
    userId: row[DatasetColumnEnum.UserId],
    age: toNumber(row[DatasetColumnEnum.Age]),
    country: row[DatasetColumnEnum.Country],
    streamingPlatform: row[DatasetColumnEnum.StreamingPlatform],
    topGenre: row[DatasetColumnEnum.TopGenre],
    minutesStreamedPerDay: toNumber(row[DatasetColumnEnum.MinutesStreamedPerDay]),
    numberOfSongsLiked: toNumber(row[DatasetColumnEnum.NumberOfSongsLiked]),
    mostPlayedArtist: row[DatasetColumnEnum.MostPlayedArtist],
    subscriptionType: row[DatasetColumnEnum.SubscriptionType],
    listeningTime: row[DatasetColumnEnum.ListeningTime],
    discoverWeeklyEngagement: toNumber(
      row[DatasetColumnEnum.DiscoverWeeklyEngagement],
    ),
    repeatSongRate: toNumber(row[DatasetColumnEnum.RepeatSongRate]),
  };
};

const parseCsv = (csvText: string): Promise<RawCsvRowInterface[]> => {
  return new Promise<RawCsvRowInterface[]>((resolve, reject): void => {
    Papa.parse<RawCsvRowInterface>(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results: ParseResult<RawCsvRowInterface>): void => {
        if (results.errors.length > 0) {
          const message = results.errors
            .map((error): string => error.message)
            .join(" | ");
          reject(new Error(message));
          return;
        }

        const validRows = results.data.filter(
          (row: RawCsvRowInterface): boolean => isRawCsvRowValid(row),
        );
        resolve(validRows);
      },
    });
  });
};

export const fetchListenerRecords = async (): Promise<ListenerRecordInterface[]> => {
  const response = await fetch(DATASET_PUBLIC_PATH);

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  const csvText = await response.text();
  const rawRows = await parseCsv(csvText);
  return rawRows.map(
    (row: RawCsvRowInterface): ListenerRecordInterface => normalizeRow(row),
  );
};
