import * as d3 from "d3";
import {
  DissociatedCategoryTotalAnnotationInterface,
  DissociatedSegmentAnnotationInterface,
  GroupBucketInterface,
  PointNodeInterface,
} from "@/domain/interfaces";

export const SECTION_POINT_DIAMETER = 12;
export const SECTION_POINT_GAP = 4;
export const GROUP_FRAME_PADDING = 14;
export const POINT_DEFAULT_OPACITY = 1;
export const POINT_DIMMED_OPACITY = 0.2;
export const HOVER_HITBOX_PADDING = 6;
const POINT_MIN_RENDER_RADIUS = 4;
export const POINT_STROKE_WIDTH = 1;
export const ANNOTATION_EDGE_PADDING = 10;
export const CHART_TOP_INSET = 46;
export const CHART_BOTTOM_INSET = 26;
export const COUNTRY_TAG_WIDTH = 220;
export const COUNTRY_TAG_HEIGHT = 28;
const DEFAULT_COUNTRY_TAG_VERTICAL_OFFSET = 22;

export const MAP_LAYER_ACTIVE_OPACITY = 1;
export const MAP_LAYER_INACTIVE_OPACITY = 0;
export const MAP_LAYER_OPACITY_TRANSITION = "opacity 680ms ease";
export const MAP_PATH_HIGHLIGHT_FILL = "#93c5fd";
export const MAP_PATH_HIGHLIGHT_FILL_OPACITY = 0.82;
export const MAP_PATH_HIGHLIGHT_OPACITY = 0.9;
export const MAP_PATH_BASE_OPACITY = 0.62;
export const MAP_PATH_HIGHLIGHT_STROKE = "#2563eb";
export const MAP_PATH_HIGHLIGHT_STROKE_WIDTH = 1.8;
export const MAP_PATH_BASE_STROKE_WIDTH = 0.8;
export const MAP_PATH_TRANSITION = "fill 420ms ease, stroke 420ms ease, opacity 420ms ease";
export const MAP_TAG_BOUNDARY_PADDING = 12;
export const MAP_TAG_CONNECTOR_RADIUS = 1.8;
export const MAP_TAG_CONNECTOR_STROKE_WIDTH = 1.3;
export const MAP_TAG_CORNER_RADIUS = 10;
export const MAP_TAG_STROKE_WIDTH = 1.1;
export const MAP_BUBBLE_REVEALED_OPACITY = 0.45;
export const MAP_BUBBLE_HIDDEN_OPACITY = 0;
export const MAP_BUBBLE_HIDDEN_RADIUS = 0;
export const MAP_BUBBLE_STROKE_WIDTH = 1.2;
export const MAP_BUBBLE_TRANSITION = "r 700ms ease, opacity 700ms ease, fill 700ms ease";
export const MAP_BUBBLE_DARKER_STROKE_FACTOR = 0.85;
export const MAP_CONNECTOR_DARKER_FACTOR = 0.95;
export const MAP_TAG_DARKER_STROKE_FACTOR = 0.9;
export const MAP_BUBBLE_FALLBACK_STROKE = "#0f172a";
export const MAP_TAG_BACKGROUND = "rgba(255,255,255,0.96)";
export const MAP_TAG_TEXT_COLOR = "#0f172a";
export const MAP_DISTANCE_MIN = 1;
export const MAP_TAG_CONNECTOR_END_PADDING_X = 12;
export const MAP_TAG_CONNECTOR_END_PADDING_Y = 2;

export const ANNOTATION_COMPARISON_HIGHER_COLOR = "#16a34a";
export const ANNOTATION_COMPARISON_LOWER_COLOR = "#dc2626";
export const ANNOTATION_COMPARISON_NEUTRAL_COLOR = "#0f172a";
export const ANNOTATION_BADGE_STRONG_BACKGROUND = "rgba(255,255,255,0.98)";
export const ANNOTATION_BADGE_SOFT_BACKGROUND = "rgba(255,255,255,0.96)";
export const ANNOTATION_GROUP_BADGE_HEIGHT = 26;
export const ANNOTATION_GROUP_BADGE_RADIUS = 13;
export const ANNOTATION_GROUP_BADGE_STROKE_WIDTH = 1.4;
export const ANNOTATION_SEGMENT_BADGE_HEIGHT = 22;
export const ANNOTATION_SEGMENT_BADGE_RADIUS = 11;
export const ANNOTATION_SEGMENT_BADGE_STROKE_WIDTH = 1.2;
export const ANNOTATION_TOTAL_STROKE_OPACITY = 0.38;
export const ANNOTATION_SEGMENT_DEFAULT_STROKE_OPACITY = 0.34;
export const ANNOTATION_BADGE_DEFAULT_CENTER_Y = 18;
export const ANNOTATION_BADGE_TEXT_HALF_HEIGHT = 13;

export const GROUP_FRAME_CORNER_RADIUS = 22;
export const GROUP_FRAME_NEUTRAL_COLOR = "#4E79A7";
export const GROUP_FRAME_FILL_HIGHLIGHT_OPACITY = 0.16;
export const GROUP_FRAME_FILL_BASE_OPACITY = 0.1;
export const GROUP_FRAME_STROKE_HIGHLIGHT_OPACITY = 0.7;
export const GROUP_FRAME_STROKE_BASE_OPACITY = 0.4;
export const GROUP_FRAME_STROKE_DASHARRAY = "6 8";
export const GROUP_FRAME_HIGHLIGHT_STROKE_WIDTH = 2;
export const GROUP_FRAME_BASE_STROKE_WIDTH = 1.5;
export const POINT_MAP_MORPH_DIMMED_OPACITY = 0.08;
export const POINT_MAP_MORPH_VISIBLE_OPACITY = 0.42;
export const POINT_MAP_MORPH_HIDDEN_OPACITY = 0;
export const POINT_DROP_SHADOW_FILTER = "drop-shadow(0 1px 1.5px rgba(15,23,42,0.16))";
export const POINT_OPACITY_TRANSITION = "opacity 180ms ease";
export const INTERACTIVE_CURSOR = "pointer";
export const SVG_FULL_SIZE = "100%";
export const DEFAULT_CANVAS_ARIA_LABEL = "Visualisation des points agreges";
const WITH_OPACITY_FALLBACK_RGB = "148, 163, 184";
const POINT_STROKE_FALLBACK_COLOR = "rgba(15,23,42,0.24)";
const POINT_STROKE_DARKEN_FACTOR = 0.7;
const POINT_STROKE_RESOLVED_OPACITY = 0.34;
const COUNT_BADGE_MIN_WIDTH = 36;
const COUNT_BADGE_DIGIT_WIDTH = 10;
const COUNT_BADGE_HORIZONTAL_PADDING = 12;
const TOTAL_BADGE_MIN_WIDTH = 140;
const TOTAL_BADGE_LETTER_WIDTH = 7;
const TOTAL_BADGE_HORIZONTAL_PADDING = 24;
const GROUP_BADGE_MIN_WIDTH = 118;

const EUROPEAN_COUNTRY_TAG_OFFSETS: Record<string, { dx: number; dy: number }> = {
  UK: { dx: 0, dy: 88 },
  France: { dx: 0, dy: -126 },
  Germany: { dx: 220, dy: -110 },
  USA: { dx: 0, dy: 28 },
};

const MAP_COUNTRY_FRENCH_LABELS: Record<string, string> = {
  Australia: "Australie",
  Brazil: "Bresil",
  Canada: "Canada",
  France: "France",
  Germany: "Allemagne",
  India: "Inde",
  Japan: "Japon",
  Mexico: "Mexique",
  UK: "Royaume-Uni",
  USA: "Etats-Unis",
};

export interface WorldTopologyInterface {
  type: "Topology";
  objects: {
    countries: {
      type: "GeometryCollection";
      geometries: unknown[];
    };
  };
  arcs: unknown[];
  transform?: {
    scale: [number, number];
    translate: [number, number];
  };
}

export const withOpacity = (color: string, opacity: number): string => {
  const parsed = d3.color(color);

  if (!parsed) {
    return `rgba(${WITH_OPACITY_FALLBACK_RGB}, ${opacity})`;
  }

  parsed.opacity = opacity;
  return parsed.toString();
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const resolveRenderRadius = (point: PointNodeInterface): number => {
  return Math.max(point.diameter / 2, POINT_MIN_RENDER_RADIUS);
};

export const resolvePointStrokeColor = (color: string): string => {
  const parsed = d3.color(color);

  if (!parsed) {
    return POINT_STROKE_FALLBACK_COLOR;
  }

  parsed.opacity = 1;
  return parsed
    .darker(POINT_STROKE_DARKEN_FACTOR)
    .copy({ opacity: POINT_STROKE_RESOLVED_OPACITY })
    .toString();
};

export const resolveCountBadgeWidth = (count: number): number => {
  return Math.max(
    COUNT_BADGE_MIN_WIDTH,
    `${count.toLocaleString()}`.length * COUNT_BADGE_DIGIT_WIDTH +
      COUNT_BADGE_HORIZONTAL_PADDING,
  );
};

export const resolveTotalBadgeWidth = (
  annotation: DissociatedCategoryTotalAnnotationInterface,
): number => {
  const label = `${annotation.categoryLabel}: ${annotation.rowCount.toLocaleString()} utilisateurs`;
  return Math.max(
    TOTAL_BADGE_MIN_WIDTH,
    label.length * TOTAL_BADGE_LETTER_WIDTH + TOTAL_BADGE_HORIZONTAL_PADDING,
  );
};

export const resolveGroupBadgeWidth = (group: GroupBucketInterface): number => {
  const label = `${group.rowCount.toLocaleString()} utilisateurs`;
  return Math.max(
    GROUP_BADGE_MIN_WIDTH,
    label.length * TOTAL_BADGE_LETTER_WIDTH + TOTAL_BADGE_HORIZONTAL_PADDING,
  );
};

export const resolveCountryTagPosition = (
  countryKey: string,
  x: number,
  y: number,
  radius: number,
): { x: number; y: number } => {
  const offset = EUROPEAN_COUNTRY_TAG_OFFSETS[countryKey];

  if (!offset) {
    return {
      x,
      y: y - radius - DEFAULT_COUNTRY_TAG_VERTICAL_OFFSET,
    };
  }

  return {
    x: x + offset.dx,
    y: y + offset.dy,
  };
};

export const resolveFrenchCountryLabel = (countryKey: string, fallbackLabel: string): string => {
  return MAP_COUNTRY_FRENCH_LABELS[countryKey] ?? fallbackLabel;
};

export const resolveHoveredCategoryKey = (
  hoveredCategoryKey: string | null,
  segments: DissociatedSegmentAnnotationInterface[] | undefined,
): string | null => {
  if (!hoveredCategoryKey) {
    return null;
  }

  const hasHoveredCategory = segments?.some((segment): boolean => {
    return segment.categoryKey === hoveredCategoryKey;
  });

  return hasHoveredCategory ? hoveredCategoryKey : null;
};
