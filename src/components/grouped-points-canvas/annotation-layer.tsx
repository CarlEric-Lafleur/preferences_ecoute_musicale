import {
  ANNOTATION_FONT_SIZE_MD,
  ANNOTATION_FONT_SIZE_SM,
} from "@/domain/constants";
import {
  DissociatedCategoryTotalAnnotationInterface,
  DissociatedSegmentAnnotationInterface,
  GroupBucketInterface,
} from "@/domain/interfaces";
import {
  ANNOTATION_BADGE_DEFAULT_CENTER_Y,
  ANNOTATION_BADGE_SOFT_BACKGROUND,
  ANNOTATION_BADGE_STRONG_BACKGROUND,
  ANNOTATION_BADGE_TEXT_HALF_HEIGHT,
  ANNOTATION_COMPARISON_HIGHER_COLOR,
  ANNOTATION_COMPARISON_LOWER_COLOR,
  ANNOTATION_COMPARISON_NEUTRAL_COLOR,
  ANNOTATION_GROUP_BADGE_HEIGHT,
  ANNOTATION_GROUP_BADGE_RADIUS,
  ANNOTATION_GROUP_BADGE_STROKE_WIDTH,
  ANNOTATION_SEGMENT_BADGE_HEIGHT,
  ANNOTATION_SEGMENT_BADGE_RADIUS,
  ANNOTATION_SEGMENT_BADGE_STROKE_WIDTH,
  ANNOTATION_SEGMENT_DEFAULT_STROKE_OPACITY,
  ANNOTATION_TOTAL_STROKE_OPACITY,
  CHART_TOP_INSET,
  ANNOTATION_EDGE_PADDING,
  clamp,
  resolveCountBadgeWidth,
  resolveGroupBadgeWidth,
  resolveTotalBadgeWidth,
  withOpacity,
} from "./canvas-utils";

interface AnnotationLayerPropsInterface {
  activeGroup: GroupBucketInterface | undefined;
  activeTotal: DissociatedCategoryTotalAnnotationInterface | undefined;
  dissociatedSegments: DissociatedSegmentAnnotationInterface[];
  activeSegments: DissociatedSegmentAnnotationInterface[];
  groupsToRender: GroupBucketInterface[];
  hoveredSegmentRowCount: number | null;
  canvasWidth: number;
  effectiveCanvasHeight: number;
}

export function AnnotationLayer({
  activeGroup,
  activeTotal,
  dissociatedSegments,
  activeSegments,
  groupsToRender,
  hoveredSegmentRowCount,
  canvasWidth,
  effectiveCanvasHeight,
}: AnnotationLayerPropsInterface) {
  const resolveClampedTotalAnnotationX = (
    centerX: number,
    badgeWidth: number,
  ): number => {
    const halfWidth = badgeWidth / 2;

    return clamp(
      centerX,
      halfWidth + ANNOTATION_EDGE_PADDING,
      canvasWidth - halfWidth - ANNOTATION_EDGE_PADDING,
    );
  };

  const resolveClampedAnnotationY = (centerY: number): number => {
    return clamp(
      centerY,
      ANNOTATION_BADGE_TEXT_HALF_HEIGHT + ANNOTATION_EDGE_PADDING,
      effectiveCanvasHeight - ANNOTATION_BADGE_TEXT_HALF_HEIGHT - ANNOTATION_EDGE_PADDING,
    );
  };

  return (
    <g className="annotation-layer" pointerEvents="none">
      {activeGroup && !activeTotal && !dissociatedSegments.length && groupsToRender.map((group: GroupBucketInterface) => {
        const comparisonColor =
          group.rowCount > activeGroup.rowCount
            ? ANNOTATION_COMPARISON_HIGHER_COLOR
            : group.rowCount < activeGroup.rowCount
            ? ANNOTATION_COMPARISON_LOWER_COLOR
            : ANNOTATION_COMPARISON_NEUTRAL_COLOR;
        const badgeWidth = resolveGroupBadgeWidth(group);
        const centerX = resolveClampedTotalAnnotationX(group.x + group.width / 2, badgeWidth);

        return (
          <g
            key={group.key}
            className="group-annotation"
            transform={`translate(${centerX},${resolveClampedAnnotationY(ANNOTATION_BADGE_DEFAULT_CENTER_Y)})`}
          >
            <rect
              fill={ANNOTATION_BADGE_STRONG_BACKGROUND}
              height={ANNOTATION_GROUP_BADGE_HEIGHT}
              rx={ANNOTATION_GROUP_BADGE_RADIUS}
              ry={ANNOTATION_GROUP_BADGE_RADIUS}
              stroke={comparisonColor}
              strokeWidth={ANNOTATION_GROUP_BADGE_STROKE_WIDTH}
              width={badgeWidth}
              x={-badgeWidth / 2}
              y={-ANNOTATION_GROUP_BADGE_RADIUS}
            />
            <text
              dominantBaseline="central"
              fill={comparisonColor}
              fontSize={ANNOTATION_FONT_SIZE_MD}
              fontWeight="700"
              textAnchor="middle"
            >
              {`${group.rowCount.toLocaleString()} utilisateurs`}
            </text>
          </g>
        );
      })}

      {activeSegments.map((segment: DissociatedSegmentAnnotationInterface) => {
        const badgeWidth = resolveCountBadgeWidth(segment.rowCount);

        return (
          <g
            key={segment.key}
            className="segment-annotation"
            transform={`translate(${segment.x + segment.width / 2},${resolveClampedAnnotationY(
              segment.y + CHART_TOP_INSET + segment.height / 2,
            )})`}
          >
            <rect
              fill={ANNOTATION_BADGE_SOFT_BACKGROUND}
              height={ANNOTATION_SEGMENT_BADGE_HEIGHT}
              rx={ANNOTATION_SEGMENT_BADGE_RADIUS}
              ry={ANNOTATION_SEGMENT_BADGE_RADIUS}
              stroke={
                hoveredSegmentRowCount === null
                  ? withOpacity(segment.color, ANNOTATION_SEGMENT_DEFAULT_STROKE_OPACITY)
                  : segment.rowCount > hoveredSegmentRowCount
                  ? ANNOTATION_COMPARISON_HIGHER_COLOR
                  : segment.rowCount < hoveredSegmentRowCount
                  ? ANNOTATION_COMPARISON_LOWER_COLOR
                  : ANNOTATION_COMPARISON_NEUTRAL_COLOR
              }
              strokeWidth={ANNOTATION_SEGMENT_BADGE_STROKE_WIDTH}
              width={badgeWidth}
              x={-badgeWidth / 2}
              y={-ANNOTATION_SEGMENT_BADGE_RADIUS}
            />
            <text
              dominantBaseline="central"
              fill={
                hoveredSegmentRowCount === null
                  ? segment.color
                  : segment.rowCount > hoveredSegmentRowCount
                  ? ANNOTATION_COMPARISON_HIGHER_COLOR
                  : segment.rowCount < hoveredSegmentRowCount
                  ? ANNOTATION_COMPARISON_LOWER_COLOR
                  : ANNOTATION_COMPARISON_NEUTRAL_COLOR
              }
              fontSize={ANNOTATION_FONT_SIZE_SM}
              fontWeight="700"
              textAnchor="middle"
            >
              {segment.rowCount.toLocaleString()}
            </text>
          </g>
        );
      })}

      {activeTotal && (
        <g
          className="total-annotation"
          transform={`translate(${resolveClampedTotalAnnotationX(
            activeTotal.x,
            resolveTotalBadgeWidth(activeTotal),
          )},${resolveClampedAnnotationY(ANNOTATION_BADGE_DEFAULT_CENTER_Y)})`}
        >
          <rect
            fill={ANNOTATION_BADGE_STRONG_BACKGROUND}
            height={ANNOTATION_GROUP_BADGE_HEIGHT}
            rx={ANNOTATION_GROUP_BADGE_RADIUS}
            ry={ANNOTATION_GROUP_BADGE_RADIUS}
            stroke={withOpacity(activeTotal.color, ANNOTATION_TOTAL_STROKE_OPACITY)}
            strokeWidth={ANNOTATION_SEGMENT_BADGE_STROKE_WIDTH}
            width={resolveTotalBadgeWidth(activeTotal)}
            x={-resolveTotalBadgeWidth(activeTotal) / 2}
            y={-ANNOTATION_GROUP_BADGE_RADIUS}
          />
          <text
            dominantBaseline="central"
            fill={ANNOTATION_COMPARISON_NEUTRAL_COLOR}
            fontSize={ANNOTATION_FONT_SIZE_MD}
            fontWeight="700"
            textAnchor="middle"
          >
            {`${activeTotal.categoryLabel}: ${activeTotal.rowCount.toLocaleString()} utilisateurs`}
          </text>
        </g>
      )}
    </g>
  );
}
