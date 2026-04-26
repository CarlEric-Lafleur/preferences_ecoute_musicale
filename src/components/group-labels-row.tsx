import {
  AXIS_LABEL_FONT_SIZE,
  GROUP_LABEL_FONT_SIZE,
  GROUP_LABEL_ROW_HEIGHT,
  GROUP_LABEL_VERTICAL_OFFSET,
} from "@/domain/constants";
import { GroupBucketInterface } from "@/domain/interfaces";

interface GroupLabelsRowPropsInterface {
  groups: GroupBucketInterface[];
  canvasWidth: number;
  canvasHeight: number;
  activeGroupKey?: string | null;
  groupingVariableLabel?: string;
  onGroupHover?: (groupKey: string | null) => void;
  renderedWidth?: number;
  renderedOffset?: number;
}

export function GroupLabelsRow(props: GroupLabelsRowPropsInterface) {
  const groupLabelBottomOffset = GROUP_LABEL_VERTICAL_OFFSET + 8;

  return (
    <div
      className="relative"
      style={{
        width: props.renderedWidth !== undefined ? props.renderedWidth : "100%",
        height: GROUP_LABEL_ROW_HEIGHT,
        marginLeft: props.renderedOffset ?? 0,
      }}
    >
      {props.groups.map((group: GroupBucketInterface) => {
        const centerPercentage =
          ((group.x + group.width / 2) / props.canvasWidth) * 100;
        const widthPercentage = (Math.max(group.width, 96) / props.canvasWidth) * 100;

        return (
          <div
            key={group.key}
            className={`absolute rounded-full border px-3 py-1.5 text-center font-semibold leading-none shadow-sm transition ${
              props.activeGroupKey === group.key
                ? "border-sky-300 bg-sky-50 text-sky-900"
                : "border-slate-200/80 bg-white/90 text-slate-600"
            }`}
            style={{
              left: `${centerPercentage}%`,
              bottom: groupLabelBottomOffset,
              width: `${widthPercentage}%`,
              minWidth: "fit-content",
              transform: "translateX(-50%)",
              fontSize: GROUP_LABEL_FONT_SIZE,
            }}
            onMouseEnter={() => {
              props.onGroupHover?.(group.key);
            }}
            onMouseLeave={() => {
              props.onGroupHover?.(null);
            }}
            title={group.label}
          >
            {group.label}
          </div>
        );
      })}

      {props.groupingVariableLabel && (
        <div
          className="absolute inset-x-0 bottom-0 text-center font-semibold uppercase tracking-[0.14em] text-slate-500"
          style={{ fontSize: AXIS_LABEL_FONT_SIZE }}
        >
          {props.groupingVariableLabel}
        </div>
      )}
    </div>
  );
}
