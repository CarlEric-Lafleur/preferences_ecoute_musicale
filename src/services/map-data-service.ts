import {
  COUNTRY_COORDINATES,
  COUNTRY_NAME_ALIASES,
  MAP_BUBBLE_SCALE_UP_FACTOR,
  MAP_BUBBLE_NORMALIZE_FACTOR,
  MAP_MAX_BUBBLE_RADIUS,
  MAP_MAX_POINT_DIAMETER,
  MAP_MIN_BUBBLE_RADIUS,
  MAP_MIN_POINT_DIAMETER,
  MAP_MORPH_POINT_COLOR,
  POINT_ID_PREFIX,
} from "@/domain/constants";
import {
  ListenerRecordInterface,
  MapCountryBubbleInterface,
  PointNodeInterface,
} from "@/domain/interfaces";
import { projectCoordinates } from "@/services/map-projection-service";

interface CountryAggregationInterface {
  canonicalCountry: string;
  listenerCount: number;
  totalMinutes: number;
}

interface CountryAggregationWithPointCountInterface extends CountryAggregationInterface {
  pointCount: number;
}

const normalizeCountryName = (countryName: string): string => {
  const trimmed = countryName.trim();
  return COUNTRY_NAME_ALIASES[trimmed] ?? trimmed;
};

const allocatePointCounts = (
  rows: CountryAggregationInterface[],
  totalPoints: number,
): CountryAggregationWithPointCountInterface[] => {
  if (rows.length === 0 || totalPoints <= 0) {
    return [];
  }

  const totalRows = rows.reduce((sum: number, row: CountryAggregationInterface): number => {
    return sum + row.listenerCount;
  }, 0);

  if (totalRows === 0) {
    return rows.map((row: CountryAggregationInterface): CountryAggregationWithPointCountInterface => {
      return {
        ...row,
        pointCount: 0,
      };
    });
  }

  const provisional = rows.map((row: CountryAggregationInterface) => {
    const rawCount = (row.listenerCount / totalRows) * totalPoints;
    const baseCount = Math.floor(rawCount);

    return {
      row,
      baseCount,
      fraction: rawCount - baseCount,
    };
  });

  const assigned = provisional.reduce((sum: number, item): number => {
    return sum + item.baseCount;
  }, 0);

  const remaining = Math.max(0, totalPoints - assigned);
  const sortedIndices = provisional
    .map((_, index: number): number => index)
    .sort((leftIndex: number, rightIndex: number): number => {
      const left = provisional[leftIndex];
      const right = provisional[rightIndex];

      if (left.fraction !== right.fraction) {
        return right.fraction - left.fraction;
      }

      if (left.row.listenerCount !== right.row.listenerCount) {
        return right.row.listenerCount - left.row.listenerCount;
      }

      return left.row.canonicalCountry.localeCompare(right.row.canonicalCountry);
    });

  const allocated = provisional.map((item): CountryAggregationWithPointCountInterface => {
    return {
      ...item.row,
      pointCount: item.baseCount,
    };
  });

  for (let index = 0; index < remaining; index += 1) {
    const allocatedIndex = sortedIndices[index % sortedIndices.length];
    allocated[allocatedIndex].pointCount += 1;
  }

  return allocated;
};

const resolveScaledRadius = (
  meanMinutes: number,
  minimumMinutes: number,
  maximumMinutes: number,
): number => {
  if (maximumMinutes <= minimumMinutes) {
    return MAP_MIN_BUBBLE_RADIUS;
  }

  const minArea = MAP_MIN_BUBBLE_RADIUS * MAP_MIN_BUBBLE_RADIUS;
  const maxArea = MAP_MAX_BUBBLE_RADIUS * MAP_MAX_BUBBLE_RADIUS;

  const normalized = (meanMinutes - minimumMinutes) / (maximumMinutes - minimumMinutes);
  const scaledArea = MAP_BUBBLE_SCALE_UP_FACTOR*(minArea + (normalized * (maxArea - minArea))/MAP_BUBBLE_NORMALIZE_FACTOR);
  return Math.sqrt(scaledArea);
};

const resolvePointDiameter = (countryRadius: number): number => {
  const normalized = (countryRadius - MAP_MIN_BUBBLE_RADIUS) / (MAP_MAX_BUBBLE_RADIUS - MAP_MIN_BUBBLE_RADIUS);
  return MAP_MIN_POINT_DIAMETER + normalized * (MAP_MAX_POINT_DIAMETER - MAP_MIN_POINT_DIAMETER);
};

export const buildMapMorphData = (
  records: ListenerRecordInterface[],
  totalPoints: number,
  canvasWidth: number,
  canvasHeight: number,
): {
  points: PointNodeInterface[];
  countryBubbles: MapCountryBubbleInterface[];
  minimumMinutes: number;
  maximumMinutes: number;
} => {
  const aggregations = new Map<string, CountryAggregationInterface>();

  records.forEach((record: ListenerRecordInterface): void => {
    const canonicalCountry = normalizeCountryName(record.country);

    if (!COUNTRY_COORDINATES[canonicalCountry]) {
      return;
    }

    const current = aggregations.get(canonicalCountry);

    if (!current) {
      aggregations.set(canonicalCountry, {
        canonicalCountry,
        listenerCount: 1,
        totalMinutes: record.minutesStreamedPerDay,
      });
      return;
    }

    current.listenerCount += 1;
    current.totalMinutes += record.minutesStreamedPerDay;
  });

  const rows = Array.from(aggregations.values());

  if (rows.length === 0) {
    return {
      points: [],
      countryBubbles: [],
      minimumMinutes: 0,
      maximumMinutes: 0,
    };
  }

  const minimumMinutesAcrossCountries = Math.min(
    ...rows.map((row: CountryAggregationInterface): number => row.totalMinutes / row.listenerCount),
  );

  const maximumMinutesAcrossCountries = Math.max(
    ...rows.map((row: CountryAggregationInterface): number => row.totalMinutes / row.listenerCount),
  );

  const countryBubbles: MapCountryBubbleInterface[] = rows
    .map((row: CountryAggregationInterface): MapCountryBubbleInterface | null => {
      const coordinates = COUNTRY_COORDINATES[row.canonicalCountry];
      const projected = projectCoordinates(
        canvasWidth,
        canvasHeight,
        coordinates.longitude,
        coordinates.latitude,
      );

      if (!projected) {
        return null;
      }

      return {
        countryKey: row.canonicalCountry,
        countryLabel: row.canonicalCountry,
        listenerCount: row.listenerCount,
        meanMinutesStreamedPerDay: row.totalMinutes / row.listenerCount,
        x: projected.x,
        y: projected.y,
        radius: resolveScaledRadius(
          row.totalMinutes / row.listenerCount,
          minimumMinutesAcrossCountries,
          maximumMinutesAcrossCountries,
        ),
      };
    })
    .filter((row): row is MapCountryBubbleInterface => row !== null)
    .sort((left: MapCountryBubbleInterface, right: MapCountryBubbleInterface): number => {
      if (left.meanMinutesStreamedPerDay !== right.meanMinutesStreamedPerDay) {
        return left.meanMinutesStreamedPerDay - right.meanMinutesStreamedPerDay;
      }

      return left.countryLabel.localeCompare(right.countryLabel);
    });

  const minimumMinutes = Math.min(
    ...countryBubbles.map((countryBubble: MapCountryBubbleInterface): number => {
      return countryBubble.meanMinutesStreamedPerDay;
    }),
  );
  const maximumMinutes = Math.max(
    ...countryBubbles.map((countryBubble: MapCountryBubbleInterface): number => {
      return countryBubble.meanMinutesStreamedPerDay;
    }),
  );

  const allocatedCounts = allocatePointCounts(
    rows.filter((row: CountryAggregationInterface): boolean => {
      return countryBubbles.some((countryBubble: MapCountryBubbleInterface): boolean => {
        return countryBubble.countryKey === row.canonicalCountry;
      });
    }),
    totalPoints,
  );

  const points: PointNodeInterface[] = [];
  let globalPointIndex = 0;

  allocatedCounts.forEach((row: CountryAggregationWithPointCountInterface): void => {
    const bubble = countryBubbles.find((countryBubble: MapCountryBubbleInterface): boolean => {
      return countryBubble.countryKey === row.canonicalCountry;
    });

    if (!bubble) {
      return;
    }

    const pointDiameter = resolvePointDiameter(bubble.radius);

    for (let index = 0; index < row.pointCount; index += 1) {
      points.push({
        id: `${POINT_ID_PREFIX}_${globalPointIndex}`,
        groupKey: bubble.countryKey,
        groupLabel: bubble.countryLabel,
        categoryKey: bubble.countryKey,
        categoryLabel: bubble.countryLabel,
        color: MAP_MORPH_POINT_COLOR,
        x: bubble.x - pointDiameter / 2,
        y: bubble.y - pointDiameter / 2,
        diameter: pointDiameter,
      });

      globalPointIndex += 1;
    }
  });

  return {
    points,
    countryBubbles,
    minimumMinutes,
    maximumMinutes,
  };
};
