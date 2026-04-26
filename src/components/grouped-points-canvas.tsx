import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";
import {
  COUNTRY_NAME_ALIASES,
  MAP_BUBBLE_END,
  MAP_BUBBLE_START,
  MAP_WORLD_TOPOLOGY_PUBLIC_PATH,
  POINT_ANIMATION_DURATION_SECONDS,
} from "@/domain/constants";
import {
  DissociatedCategoryTotalAnnotationInterface,
  DissociatedSegmentAnnotationInterface,
  GroupBucketInterface,
  MapMorphOverlayInterface,
  PointNodeInterface,
} from "@/domain/interfaces";
import { buildMapProjection } from "@/services/map-projection-service";
import { AnnotationLayer } from "@/components/grouped-points-canvas/annotation-layer";
import {
  MapMorphLayer,
  MapPathDataInterface,
} from "@/components/grouped-points-canvas/map-morph-layer";
import {
  CHART_BOTTOM_INSET,
  CHART_TOP_INSET,
  DEFAULT_CANVAS_ARIA_LABEL,
  GROUP_FRAME_PADDING,
  GROUP_FRAME_BASE_STROKE_WIDTH,
  GROUP_FRAME_CORNER_RADIUS,
  GROUP_FRAME_FILL_BASE_OPACITY,
  GROUP_FRAME_FILL_HIGHLIGHT_OPACITY,
  GROUP_FRAME_HIGHLIGHT_STROKE_WIDTH,
  GROUP_FRAME_NEUTRAL_COLOR,
  GROUP_FRAME_STROKE_BASE_OPACITY,
  GROUP_FRAME_STROKE_DASHARRAY,
  GROUP_FRAME_STROKE_HIGHLIGHT_OPACITY,
  HOVER_HITBOX_PADDING,
  INTERACTIVE_CURSOR,
  POINT_DEFAULT_OPACITY,
  POINT_DROP_SHADOW_FILTER,
  POINT_DIMMED_OPACITY,
  POINT_MAP_MORPH_DIMMED_OPACITY,
  POINT_MAP_MORPH_HIDDEN_OPACITY,
  POINT_MAP_MORPH_VISIBLE_OPACITY,
  POINT_OPACITY_TRANSITION,
  POINT_STROKE_WIDTH,
  SECTION_POINT_DIAMETER,
  SECTION_POINT_GAP,
  SVG_FULL_SIZE,
  WorldTopologyInterface,
  resolveHoveredCategoryKey,
  resolvePointStrokeColor,
  resolveRenderRadius,
  withOpacity,
} from "@/components/grouped-points-canvas/canvas-utils";

interface GroupedPointsCanvasPropsInterface {
  points: PointNodeInterface[];
  canvasWidth: number;
  canvasHeight: number;
  groups?: GroupBucketInterface[];
  dissociatedCategoryTotals?: DissociatedCategoryTotalAnnotationInterface[];
  dissociatedSegments?: DissociatedSegmentAnnotationInterface[];
  mapMorphOverlay?: MapMorphOverlayInterface;
  highlightedGroupKey?: string | null;
  isSection?: boolean;
  ariaLabel?: string;
  onGroupHover?: (groupKey: string | null) => void;
  onDissociatedSegmentHover?: (segment: DissociatedSegmentAnnotationInterface | null) => void;
}

export function GroupedPointsCanvas(props: GroupedPointsCanvasPropsInterface) {
  const [hoveredCategoryKey, setHoveredCategoryKey] = useState<string | null>(null);
  const [hoveredSegmentKey, setHoveredSegmentKey] = useState<string | null>(null);
  const [worldTopology, setWorldTopology] = useState<WorldTopologyInterface | null>(null);
  const effectiveCanvasHeight = props.canvasHeight + CHART_TOP_INSET + CHART_BOTTOM_INSET;
  const isMapMorphActive = Boolean(props.mapMorphOverlay);

  const circleRefs = useRef<Map<string, SVGCircleElement>>(new Map());
  const prevPositions = useRef<Map<string, { cx: number; cy: number }>>(new Map());
  const rectRefs = useRef<Map<string, SVGRectElement>>(new Map());
  const prevRectPositions = useRef<Map<string, { x: number; y: number; width: number; height: number }>>(new Map());

  useEffect(() => {
    if (!isMapMorphActive || worldTopology) {
      return;
    }

    let isCancelled = false;

    fetch(MAP_WORLD_TOPOLOGY_PUBLIC_PATH)
      .then((response: Response): Promise<WorldTopologyInterface> => {
        if (!response.ok) {
          throw new Error(`Failed to load map topology (${response.status})`);
        }

        return response.json() as Promise<WorldTopologyInterface>;
      })
      .then((topology: WorldTopologyInterface): void => {
        if (!isCancelled) {
          setWorldTopology(topology);
        }
      })
      .catch((): void => {
        if (!isCancelled) {
          setWorldTopology(null);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [isMapMorphActive, worldTopology]);

  const orderedCountryBubbles = useMemo(() => {
    const bubbles = props.mapMorphOverlay?.countryBubbles ?? [];

    return [...bubbles].sort((left, right): number => {
      if (left.meanMinutesStreamedPerDay !== right.meanMinutesStreamedPerDay) {
        return left.meanMinutesStreamedPerDay - right.meanMinutesStreamedPerDay;
      }

      return left.countryLabel.localeCompare(right.countryLabel);
    });
  }, [props.mapMorphOverlay?.countryBubbles]);

  const revealedCountryCount = useMemo((): number => {
    if (!props.mapMorphOverlay) {
      return 0;
    }

    return Math.min(
      orderedCountryBubbles.length,
      Math.max(0, props.mapMorphOverlay.visibleCountryCount),
    );
  }, [orderedCountryBubbles.length, props.mapMorphOverlay]);

  const revealedCountryKeys = useMemo((): Set<string> => {
    return new Set(
      orderedCountryBubbles
        .slice(0, Math.max(0, revealedCountryCount))
        .map((countryBubble: { countryKey: string }) => countryBubble.countryKey),
    );
  }, [orderedCountryBubbles, revealedCountryCount]);

  const mapPathData = useMemo((): MapPathDataInterface[] => {
    if (!isMapMorphActive || !worldTopology) {
      return [];
    }

    const projection = buildMapProjection(props.canvasWidth, props.canvasHeight);
    const geoJson = feature(
      worldTopology as unknown as Parameters<typeof feature>[0],
      worldTopology.objects.countries as unknown as Parameters<typeof feature>[1],
    );
    const pathBuilder = d3.geoPath(projection);
    const features =
      geoJson.type === "FeatureCollection" ? geoJson.features : [geoJson];

    return features
      .map((geoFeature: GeoJSON.Feature, index: number) => {
        const path = pathBuilder(geoFeature);
        const properties = geoFeature.properties as { name?: string } | null;
        const featureName = properties?.name?.trim() ?? "";
        const countryKey = featureName ? COUNTRY_NAME_ALIASES[featureName] ?? featureName : null;

        if (!path) {
          return null;
        }

        return {
          key: `${featureName}_${index}`,
          path,
          countryKey,
        };
      })
        .filter((item): item is MapPathDataInterface => Boolean(item));
  }, [isMapMorphActive, props.canvasHeight, props.canvasWidth, worldTopology]);

  const bubbleColorScale = useMemo((): d3.ScaleLinear<string, string, never> | null => {
    const overlay = props.mapMorphOverlay;

    if (!overlay) {
      return null;
    }

    return d3
      .scaleLinear<string>()
      .domain([overlay.minimumMinutes, overlay.maximumMinutes])
      .range([MAP_BUBBLE_START, MAP_BUBBLE_END])
      .interpolate(d3.interpolateHcl);
  }, [props.mapMorphOverlay]);

  const renderedPoints = useMemo((): PointNodeInterface[] => {
    if (!props.isSection) {
      return props.points;
    }

    const spacing = SECTION_POINT_DIAMETER + SECTION_POINT_GAP;
    const maxPointsPerRow = Math.max(1, Math.floor(props.canvasWidth / spacing));
    const numRows = Math.max(1, Math.ceil(props.points.length / maxPointsPerRow));
    const availableHeight = Math.max(props.canvasHeight, SECTION_POINT_DIAMETER);
    const rowHeight = availableHeight / numRows;

    return props.points.map((point: PointNodeInterface, index: number): PointNodeInterface => {
      const row = Math.floor(index / maxPointsPerRow);
      const col = index % maxPointsPerRow;

      return {
        ...point,
        diameter: SECTION_POINT_DIAMETER,
        x: col * spacing,
        y: row * rowHeight + Math.max(0, (rowHeight - SECTION_POINT_DIAMETER) / 2),
      };
    });
  }, [props.canvasHeight, props.canvasWidth, props.isSection, props.points]);

  const resolvedHoveredCategoryKey = useMemo((): string | null => {
    return resolveHoveredCategoryKey(hoveredCategoryKey, props.dissociatedSegments);
  }, [hoveredCategoryKey, props.dissociatedSegments]);

  useLayoutEffect(() => {
    const duration = POINT_ANIMATION_DURATION_SECONDS * 1000;

    renderedPoints.forEach((point: PointNodeInterface) => {
      const el = circleRefs.current.get(point.id);
      const prev = prevPositions.current.get(point.id);
      const newCx = point.x + point.diameter / 2;
      const newCy = point.y + CHART_TOP_INSET + point.diameter / 2;

      if (el && prev) {
        d3.select(el)
          .attr("cx", prev.cx)
          .attr("cy", prev.cy)
          .transition()
          .duration(duration)
          .ease(d3.easeCubicInOut)
          .attr("cx", newCx)
          .attr("cy", newCy);
      }

      prevPositions.current.set(point.id, { cx: newCx, cy: newCy });
    });

    const currentGroups = props.isSection ? [] : (props.groups ?? []);
    currentGroups.forEach((group: GroupBucketInterface) => {
      const el = rectRefs.current.get(group.key);
      const prev = prevRectPositions.current.get(group.key);
      const newX = group.x - GROUP_FRAME_PADDING;
      const newY = group.y + CHART_TOP_INSET - GROUP_FRAME_PADDING;
      const newWidth = group.width + GROUP_FRAME_PADDING * 2;
      const newHeight = group.height + GROUP_FRAME_PADDING * 2;

      if (el && prev) {
        d3.select(el)
          .attr("x", prev.x)
          .attr("y", prev.y)
          .attr("width", prev.width)
          .attr("height", prev.height)
          .transition()
          .duration(duration)
          .ease(d3.easeCubicInOut)
          .attr("x", newX)
          .attr("y", newY)
          .attr("width", newWidth)
          .attr("height", newHeight);
      }

      prevRectPositions.current.set(group.key, { x: newX, y: newY, width: newWidth, height: newHeight });
    });
  }, [renderedPoints, props.groups, props.isSection]);

  const groupsToRender = props.isSection ? [] : props.groups ?? [];
  const activeGroup = props.groups?.find(
    (group: GroupBucketInterface): boolean => group.key === props.highlightedGroupKey,
  );
  const dissociatedSegments = props.dissociatedSegments ?? [];
  const activeSegments = resolvedHoveredCategoryKey
    ? dissociatedSegments.filter((segment: DissociatedSegmentAnnotationInterface): boolean => {
        return segment.categoryKey === resolvedHoveredCategoryKey;
      })
    : [];
  const activeTotal = resolvedHoveredCategoryKey
    ? props.dissociatedCategoryTotals?.find(
        (annotation: DissociatedCategoryTotalAnnotationInterface): boolean => {
          return annotation.categoryKey === resolvedHoveredCategoryKey;
        },
      )
    : undefined;

  const hoveredSegmentRowCount = hoveredSegmentKey
    ? dissociatedSegments.find((s) => s.key === hoveredSegmentKey)?.rowCount ?? null
    : null;

  return (
    <div
      className="relative overflow-visible rounded-[24px]"
      style={{ width: SVG_FULL_SIZE, height: SVG_FULL_SIZE }}
    >
      <svg
        aria-label={props.ariaLabel ?? DEFAULT_CANVAS_ARIA_LABEL}
        className={`block h-full w-full ${isMapMorphActive ? "overflow-hidden" : "overflow-visible"}`}
        height={effectiveCanvasHeight}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        shapeRendering="geometricPrecision"
        viewBox={`0 0 ${props.canvasWidth} ${effectiveCanvasHeight}`}
        width={props.canvasWidth}
      >
        <MapMorphLayer
          bubbleColorScale={bubbleColorScale}
          canvasHeight={props.canvasHeight}
          canvasWidth={props.canvasWidth}
          isMapMorphActive={isMapMorphActive}
          mapPathData={mapPathData}
          orderedCountryBubbles={orderedCountryBubbles}
          revealedCountryKeys={revealedCountryKeys}
        />

        <g className="group-layer">
          {groupsToRender.map((group: GroupBucketInterface) => {
            const isHighlighted = activeGroup?.key === group.key;

            return (
              <rect
                key={group.key}
                ref={(el: SVGRectElement | null) => {
                  if (el) rectRefs.current.set(group.key, el);
                  else rectRefs.current.delete(group.key);
                }}
                className="group-frame"
                fill={withOpacity(
                  GROUP_FRAME_NEUTRAL_COLOR,
                  isHighlighted
                    ? GROUP_FRAME_FILL_HIGHLIGHT_OPACITY
                    : GROUP_FRAME_FILL_BASE_OPACITY,
                )}
                height={group.height + GROUP_FRAME_PADDING * 2}
                rx={GROUP_FRAME_CORNER_RADIUS}
                ry={GROUP_FRAME_CORNER_RADIUS}
                stroke={withOpacity(
                  GROUP_FRAME_NEUTRAL_COLOR,
                  isHighlighted
                    ? GROUP_FRAME_STROKE_HIGHLIGHT_OPACITY
                    : GROUP_FRAME_STROKE_BASE_OPACITY,
                )}
                strokeDasharray={GROUP_FRAME_STROKE_DASHARRAY}
                strokeWidth={
                  isHighlighted
                    ? GROUP_FRAME_HIGHLIGHT_STROKE_WIDTH
                    : GROUP_FRAME_BASE_STROKE_WIDTH
                }
                style={{ cursor: INTERACTIVE_CURSOR }}
                width={group.width + GROUP_FRAME_PADDING * 2}
                x={group.x - GROUP_FRAME_PADDING}
                y={group.y + CHART_TOP_INSET - GROUP_FRAME_PADDING}
                onMouseEnter={() => props.onGroupHover?.(group.key)}
                onMouseLeave={() => props.onGroupHover?.(null)}
              />
            );
          })}
        </g>

        <g className="point-layer" pointerEvents="none">
          {renderedPoints.map((point: PointNodeInterface) => {
            const isGroupedView = !dissociatedSegments.length;
            const isDimmed = resolvedHoveredCategoryKey && point.categoryKey
              ? point.categoryKey !== resolvedHoveredCategoryKey
              : isGroupedView && props.highlightedGroupKey
              ? point.groupKey !== props.highlightedGroupKey
              : false;

            return (
              <circle
                key={point.id}
                ref={(el: SVGCircleElement | null) => {
                  if (el) circleRefs.current.set(point.id, el);
                  else circleRefs.current.delete(point.id);
                }}
                className="point"
                cx={point.x + point.diameter / 2}
                cy={point.y + CHART_TOP_INSET + point.diameter / 2}
                fill={point.color}
                opacity={
                  isMapMorphActive
                    ? revealedCountryKeys.has(point.groupKey)
                      ? isDimmed
                        ? POINT_MAP_MORPH_DIMMED_OPACITY
                        : POINT_MAP_MORPH_VISIBLE_OPACITY
                      : POINT_MAP_MORPH_HIDDEN_OPACITY
                    : isDimmed
                    ? POINT_DIMMED_OPACITY
                    : POINT_DEFAULT_OPACITY
                }
                r={resolveRenderRadius(point)}
                stroke={resolvePointStrokeColor(point.color)}
                strokeWidth={POINT_STROKE_WIDTH}
                style={{
                  filter: POINT_DROP_SHADOW_FILTER,
                  transition: POINT_OPACITY_TRANSITION,
                }}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>

        <AnnotationLayer
          activeGroup={activeGroup}
          activeSegments={activeSegments}
          activeTotal={activeTotal}
          canvasWidth={props.canvasWidth}
          dissociatedSegments={dissociatedSegments}
          effectiveCanvasHeight={effectiveCanvasHeight}
          groupsToRender={groupsToRender}
          hoveredSegmentRowCount={hoveredSegmentRowCount}
        />

        <g className="hover-layer">
          {dissociatedSegments.map((segment: DissociatedSegmentAnnotationInterface) => (
            <rect
              key={segment.key}
              className="segment-hitbox"
              fill="transparent"
              height={segment.height + HOVER_HITBOX_PADDING * 2}
              onMouseEnter={() => {
                setHoveredCategoryKey(segment.categoryKey);
                setHoveredSegmentKey(segment.key);
                props.onDissociatedSegmentHover?.(segment);
              }}
              onMouseLeave={() => {
                setHoveredCategoryKey(null);
                setHoveredSegmentKey(null);
                props.onDissociatedSegmentHover?.(null);
              }}
              style={{ cursor: INTERACTIVE_CURSOR }}
              width={segment.width + HOVER_HITBOX_PADDING * 2}
              x={segment.x - HOVER_HITBOX_PADDING}
              y={segment.y + CHART_TOP_INSET - HOVER_HITBOX_PADDING}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}


