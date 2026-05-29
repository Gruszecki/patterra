import { useEffect, useRef } from "react";
import {
  Move,
  MoveHorizontal,
  MoveVertical,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpToLine,
  ArrowDownToLine,
  Repeat,
  Scissors,
  Trash2,
} from "lucide-react";
import {
  ANCHOR_OPTION_LABEL,
  defaultRepeatConfig,
  describeAlignment,
  isAlignmentOptionActive,
  repeatModeForAxis,
  toggleAlignmentOption,
  type AnchorAlignment,
  type AnchorAlignmentOption,
  type GradingRegionType,
  type RepeatMode,
  type RepeatRegionConfig,
} from "@/lib/grading";

interface Props {
  left: number;
  top: number;
  width: number;
  regionType: GradingRegionType;
  alignment?: AnchorAlignment;
  onAlignmentChange?: (next: AnchorAlignment) => void;
  repeat?: RepeatRegionConfig;
  onRepeatChange?: (next: RepeatRegionConfig) => void;
  onDelete: () => void;
  onClose: () => void;
}

type Group = { id: string; options: Array<{ id: AnchorAlignmentOption; Icon: typeof Move }> };

const GROUPS: Group[] = [
  { id: "both", options: [{ id: "center", Icon: Move }] },
  {
    id: "horizontal",
    options: [
      { id: "center-h", Icon: MoveHorizontal },
      { id: "left", Icon: ArrowLeftToLine },
      { id: "right", Icon: ArrowRightToLine },
    ],
  },
  {
    id: "vertical",
    options: [
      { id: "center-v", Icon: MoveVertical },
      { id: "top", Icon: ArrowUpToLine },
      { id: "bottom", Icon: ArrowDownToLine },
    ],
  },
];

function describeRepeat(cfg: RepeatRegionConfig): string {
  const parts: string[] = [];
  if (cfg.direction.horizontal) {
    parts.push(
      `Left/right${repeatModeForAxis(cfg, "horizontal") === "whole" ? " (whole)" : ""}`,
    );
  }
  if (cfg.direction.vertical) {
    parts.push(
      `Up/down${repeatModeForAxis(cfg, "vertical") === "whole" ? " (whole)" : ""}`,
    );
  }
  return parts.length === 0 ? "No direction" : parts.join(" + ");
}

export function RegionFloatingMenu({
  left,
  top,
  width,
  regionType,
  alignment,
  onAlignmentChange,
  repeat,
  onRepeatChange,
  onDelete,
  onClose,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => window.addEventListener("mousedown", onDown), 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      clearTimeout(t);
    };
  }, [onClose]);

  const isAnchor = regionType === "anchor";
  const isRepeat = regionType === "repeat";
  const repeatCfg = repeat ?? defaultRepeatConfig();

  const POPOVER_W = isAnchor ? 270 : isRepeat ? 260 : 68;
  const center = left + width / 2;
  const px = Math.max(8, center - POPOVER_W / 2);
  const py = Math.max(8, top - (isAnchor || isRepeat ? 64 : 40));

  const setRepeatDir = (axis: "horizontal" | "vertical") => {
    if (!onRepeatChange) return;
    onRepeatChange({
      ...repeatCfg,
      direction: { ...repeatCfg.direction, [axis]: !repeatCfg.direction[axis] },
    });
  };
  const setRepeatMode = (axis: "horizontal" | "vertical", mode: RepeatMode) => {
    if (!onRepeatChange) return;
    onRepeatChange({
      ...repeatCfg,
      mode: {
        horizontal: repeatModeForAxis(repeatCfg, "horizontal"),
        vertical: repeatModeForAxis(repeatCfg, "vertical"),
        [axis]: mode,
      },
    });
  };

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label="Region menu"
      className="absolute z-30 flex flex-col gap-1 rounded-md border border-border/70 bg-popover/95 p-1.5 shadow-md backdrop-blur"
      style={{ left: px, top: py, width: POPOVER_W }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-0.5">
        {isAnchor && alignment && onAlignmentChange && (
          <>
            {GROUPS.map((group, gi) => (
              <div key={group.id} className="flex items-center gap-0.5">
                {gi > 0 && <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />}
                {group.options.map(({ id, Icon }) => {
                  const active = isAlignmentOptionActive(alignment, id);
                  const label = ANCHOR_OPTION_LABEL[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-label={label}
                      aria-pressed={active}
                      title={label}
                      onClick={() => onAlignmentChange(toggleAlignmentOption(alignment, id))}
                      className={`flex h-7 w-7 items-center justify-center rounded transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            ))}
            <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />
          </>
        )}
        {isRepeat && onRepeatChange && (
          <>
            <div className="flex items-center gap-0.5">
              {(
                [
                  { axis: "horizontal" as const, Icon: MoveHorizontal, label: "Repeat left/right" },
                  { axis: "vertical" as const, Icon: MoveVertical, label: "Repeat up/down" },
                ]
              ).map(({ axis, Icon, label }) => {
                const active = repeatCfg.direction[axis];
                return (
                  <button
                    key={axis}
                    type="button"
                    aria-label={label}
                    aria-pressed={active}
                    title={label}
                    onClick={() => setRepeatDir(axis)}
                    className={`flex h-7 w-7 items-center justify-center rounded transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
            <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />
            <div className="flex items-center gap-0.5">
              {(
                [
                  { mode: "fill" as const, Icon: Repeat, label: "Fill: tile until canvas edge" },
                  { mode: "whole" as const, Icon: Scissors, label: "Whole: only full repeats" },
                ]
              ).map(({ mode, Icon, label }) => {
                const active = repeatCfg.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-label={label}
                    aria-pressed={active}
                    title={label}
                    onClick={() => setRepeatMode(mode)}
                    className={`flex h-7 w-7 items-center justify-center rounded transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
            <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />
          </>
        )}
        <button
          type="button"
          aria-label="Delete region"
          title="Delete region"
          onClick={onDelete}
          className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      {isAnchor && alignment && (
        <div className="px-1 text-[10px] leading-tight text-muted-foreground">
          {describeAlignment(alignment)}
        </div>
      )}
      {isRepeat && (
        <div className="px-1 text-[10px] leading-tight text-muted-foreground">
          {describeRepeat(repeatCfg)}
        </div>
      )}
    </div>
  );
}
