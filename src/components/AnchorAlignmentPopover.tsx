import { useEffect, useRef } from "react";
import {
  Move,
  MoveHorizontal,
  MoveVertical,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpToLine,
  ArrowDownToLine,
} from "lucide-react";
import {
  ANCHOR_OPTION_LABEL,
  describeAlignment,
  isAlignmentOptionActive,
  toggleAlignmentOption,
  type AnchorAlignment,
  type AnchorAlignmentOption,
} from "@/lib/grading";

interface Props {
  /** CSS position (relative to a `position: relative` ancestor) of the anchor rect. */
  left: number;
  top: number;
  width: number;
  value: AnchorAlignment;
  onChange: (next: AnchorAlignment) => void;
  onClose: () => void;
}

type Group = { id: string; options: Array<{ id: AnchorAlignmentOption; Icon: typeof Move }> };

const GROUPS: Group[] = [
  {
    id: "both",
    options: [{ id: "center", Icon: Move }],
  },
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

export function AnchorAlignmentPopover({ left, top, width, value, onChange, onClose }: Props) {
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

  // 7 buttons (28px) + 2 dividers (1px) + paddings ~= 230px. Add a bit for caption.
  const POPOVER_W = 240;
  const center = left + width / 2;
  const px = Math.max(8, center - POPOVER_W / 2);
  const py = Math.max(8, top - 64);

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label="Anchor alignment"
      className="absolute z-30 flex flex-col gap-1 rounded-md border border-border/70 bg-popover/95 p-1.5 shadow-md backdrop-blur"
      style={{ left: px, top: py, width: POPOVER_W }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-0.5">
        {GROUPS.map((group, gi) => (
          <div key={group.id} className="flex items-center gap-0.5">
            {gi > 0 && <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />}
            {group.options.map(({ id, Icon }) => {
              const active = isAlignmentOptionActive(value, id);
              const label = ANCHOR_OPTION_LABEL[id];
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={label}
                  aria-pressed={active}
                  title={label}
                  onClick={() => onChange(toggleAlignmentOption(value, id))}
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
      </div>
      <div className="px-1 text-[10px] leading-tight text-muted-foreground">
        {describeAlignment(value)}
      </div>
    </div>
  );
}
