import * as d3 from "d3";
import {
  ANNOTATION_FONT_SIZE_SM,
  MAP_BASE_FILL,
  MAP_BASE_STROKE,
  MAP_BUBBLE_START,
} from "@/domain/constants";
import { MapCountryBubbleInterface } from "@/domain/interfaces";
import {
  CHART_TOP_INSET,
  COUNTRY_TAG_HEIGHT,
  COUNTRY_TAG_WIDTH,
  MAP_BUBBLE_DARKER_STROKE_FACTOR,
  MAP_BUBBLE_FALLBACK_STROKE,
  MAP_BUBBLE_HIDDEN_OPACITY,
  MAP_BUBBLE_HIDDEN_RADIUS,
  MAP_BUBBLE_REVEALED_OPACITY,
  MAP_BUBBLE_STROKE_WIDTH,
  MAP_BUBBLE_TRANSITION,
  MAP_CONNECTOR_DARKER_FACTOR,
  MAP_DISTANCE_MIN,
  MAP_LAYER_ACTIVE_OPACITY,
  MAP_LAYER_INACTIVE_OPACITY,
  MAP_LAYER_OPACITY_TRANSITION,
  MAP_PATH_BASE_OPACITY,
  MAP_PATH_BASE_STROKE_WIDTH,
  MAP_PATH_HIGHLIGHT_FILL,
  MAP_PATH_HIGHLIGHT_FILL_OPACITY,
  MAP_PATH_HIGHLIGHT_OPACITY,
  MAP_PATH_HIGHLIGHT_STROKE,
  MAP_PATH_HIGHLIGHT_STROKE_WIDTH,
  MAP_PATH_TRANSITION,
  MAP_TAG_BACKGROUND,
  MAP_TAG_BOUNDARY_PADDING,
  MAP_TAG_CONNECTOR_END_PADDING_X,
  MAP_TAG_CONNECTOR_END_PADDING_Y,
  MAP_TAG_CONNECTOR_RADIUS,
  MAP_TAG_CONNECTOR_STROKE_WIDTH,
  MAP_TAG_CORNER_RADIUS,
  MAP_TAG_DARKER_STROKE_FACTOR,
  MAP_TAG_STROKE_WIDTH,
  MAP_TAG_TEXT_COLOR,
  clamp,
  resolveCountryTagPosition,
  resolveFrenchCountryLabel,
  withOpacity,
} from "./canvas-utils";

export interface MapPathDataInterface {
  key: string;
  path: string;
  countryKey: string | null;
}

interface MapMorphLayerPropsInterface {
  isMapMorphActive: boolean;
  mapPathData: MapPathDataInterface[];
  orderedCountryBubbles: MapCountryBubbleInterface[];
  revealedCountryKeys: Set<string>;
  bubbleColorScale: d3.ScaleLinear<string, string, never> | null;
  canvasWidth: number;
  canvasHeight: number;
}

export function MapMorphLayer({
  isMapMorphActive,
  mapPathData,
  orderedCountryBubbles,
  revealedCountryKeys,
  bubbleColorScale,
  canvasWidth,
  canvasHeight,
}: MapMorphLayerPropsInterface) {
  return (
    <g
      className="map-layer"
      style={{
        opacity: isMapMorphActive ? MAP_LAYER_ACTIVE_OPACITY : MAP_LAYER_INACTIVE_OPACITY,
        transition: MAP_LAYER_OPACITY_TRANSITION,
      }}
      transform={`translate(0, ${CHART_TOP_INSET})`}
    >
      {mapPathData.map((pathData) => (
        <path
          key={pathData.key}
          d={pathData.path}
          fill={
            pathData.countryKey && revealedCountryKeys.has(pathData.countryKey)
              ? withOpacity(MAP_PATH_HIGHLIGHT_FILL, MAP_PATH_HIGHLIGHT_FILL_OPACITY)
              : MAP_BASE_FILL
          }
          opacity={
            pathData.countryKey && revealedCountryKeys.has(pathData.countryKey)
              ? MAP_PATH_HIGHLIGHT_OPACITY
              : MAP_PATH_BASE_OPACITY
          }
          stroke={
            pathData.countryKey && revealedCountryKeys.has(pathData.countryKey)
              ? MAP_PATH_HIGHLIGHT_STROKE
              : MAP_BASE_STROKE
          }
          strokeWidth={
            pathData.countryKey && revealedCountryKeys.has(pathData.countryKey)
              ? MAP_PATH_HIGHLIGHT_STROKE_WIDTH
              : MAP_PATH_BASE_STROKE_WIDTH
          }
          style={{ transition: MAP_PATH_TRANSITION }}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {orderedCountryBubbles.map((countryBubble) => {
        const isRevealed = revealedCountryKeys.has(countryBubble.countryKey);
        const fillColor = bubbleColorScale
          ? bubbleColorScale(countryBubble.meanMinutesStreamedPerDay)
          : MAP_BUBBLE_START;
        const localizedCountryLabel = resolveFrenchCountryLabel(
          countryBubble.countryKey,
          countryBubble.countryLabel,
        );
        const tagPosition = resolveCountryTagPosition(
          countryBubble.countryKey,
          countryBubble.x,
          countryBubble.y,
          countryBubble.radius,
        );
        const tagX = clamp(
          tagPosition.x,
          COUNTRY_TAG_WIDTH / 2 + MAP_TAG_BOUNDARY_PADDING,
          canvasWidth - COUNTRY_TAG_WIDTH / 2 - MAP_TAG_BOUNDARY_PADDING,
        );
        const tagY = clamp(
          tagPosition.y,
          COUNTRY_TAG_HEIGHT / 2 + MAP_TAG_BOUNDARY_PADDING,
          canvasHeight - COUNTRY_TAG_HEIGHT / 2 - MAP_TAG_BOUNDARY_PADDING,
        );
        const deltaX = tagX - countryBubble.x;
        const deltaY = tagY - countryBubble.y;
        const distance = Math.max(Math.sqrt(deltaX * deltaX + deltaY * deltaY), MAP_DISTANCE_MIN);
        const vectorX = deltaX / distance;
        const vectorY = deltaY / distance;
        const lineStartX = countryBubble.x + vectorX * countryBubble.radius;
        const lineStartY = countryBubble.y + vectorY * countryBubble.radius;
        const lineEndX =
          tagX - vectorX * (COUNTRY_TAG_WIDTH / 2 - MAP_TAG_CONNECTOR_END_PADDING_X);
        const lineEndY =
          tagY - vectorY * (COUNTRY_TAG_HEIGHT / 2 - MAP_TAG_CONNECTOR_END_PADDING_Y);

        return (
          <g key={countryBubble.countryKey}>
            <circle
              cx={countryBubble.x}
              cy={countryBubble.y}
              fill={fillColor}
              opacity={isRevealed ? MAP_BUBBLE_REVEALED_OPACITY : MAP_BUBBLE_HIDDEN_OPACITY}
              r={isRevealed ? countryBubble.radius : MAP_BUBBLE_HIDDEN_RADIUS}
              stroke={
                d3.color(fillColor)?.darker(MAP_BUBBLE_DARKER_STROKE_FACTOR).toString() ??
                MAP_BUBBLE_FALLBACK_STROKE
              }
              strokeWidth={MAP_BUBBLE_STROKE_WIDTH}
              style={{
                transition: MAP_BUBBLE_TRANSITION,
              }}
            />
            {isRevealed && (
              <g>
                <line
                  stroke={
                    d3.color(fillColor)?.darker(MAP_CONNECTOR_DARKER_FACTOR).toString() ??
                    MAP_BUBBLE_FALLBACK_STROKE
                  }
                  strokeWidth={MAP_TAG_CONNECTOR_STROKE_WIDTH}
                  x1={lineStartX}
                  x2={lineEndX}
                  y1={lineStartY}
                  y2={lineEndY}
                />
                <circle
                  cx={lineEndX}
                  cy={lineEndY}
                  fill={
                    d3.color(fillColor)?.darker(MAP_CONNECTOR_DARKER_FACTOR).toString() ??
                    MAP_BUBBLE_FALLBACK_STROKE
                  }
                  r={MAP_TAG_CONNECTOR_RADIUS}
                />
              </g>
            )}
            {isRevealed && (
              <g transform={`translate(${tagX},${tagY})`}>
                <rect
                  fill={MAP_TAG_BACKGROUND}
                  height={COUNTRY_TAG_HEIGHT}
                  rx={MAP_TAG_CORNER_RADIUS}
                  ry={MAP_TAG_CORNER_RADIUS}
                  stroke={
                    d3.color(fillColor)?.darker(MAP_TAG_DARKER_STROKE_FACTOR).toString() ??
                    MAP_BUBBLE_FALLBACK_STROKE
                  }
                  strokeWidth={MAP_TAG_STROKE_WIDTH}
                  width={COUNTRY_TAG_WIDTH}
                  x={-COUNTRY_TAG_WIDTH / 2}
                  y={-COUNTRY_TAG_HEIGHT / 2}
                />
                <text
                  dominantBaseline="central"
                  fill={MAP_TAG_TEXT_COLOR}
                  fontSize={ANNOTATION_FONT_SIZE_SM}
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {`${localizedCountryLabel} • ${countryBubble.meanMinutesStreamedPerDay.toFixed(1)} min/jour`}
                </text>
              </g>
            )}
            <title>{`${localizedCountryLabel}: ${countryBubble.listenerCount.toLocaleString()} auditeurs, ${countryBubble.meanMinutesStreamedPerDay.toFixed(1)} min/jour`}</title>
          </g>
        );
      })}
    </g>
  );
}
