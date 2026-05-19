import { useEffect, useRef } from "react";
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  AlignLeft,
  AlignRight,
  AlignStartVertical,
  AlignEndVertical,
} from "lucide-react";
import type { AnchorAlignment } from "@/lib/grading";

interface Props {
  /** CSS position (relative to a `position: relative` ancestor) of the anchor rect. */
  left: number;
  top: number;
  width: number;
  value: AnchorAlignment;
  onChange: (next: AnchorAlignment) => void;
  onClose: () => void;
}

const OPTIONS: Array<{ id: AnchorAlignment; label: string; Icon: typeof AlignCenter }> = [
  { id: "center", label: "Center", Icon: AlignCenter },
  { id: "center-h", label: "Center horizontally", Icon: AlignHorizontalJustifyCenter },
  { id: "center-v", label: "Center vertically", Icon: AlignVerticalJustifyCenter },
  { id: "left", label: "Pin left", Icon: AlignLeft },
  { id: "right", label: "Pin right", Icon: AlignRight },
  { id: "top", label: "Pin top", Icon: AlignStartVertical },
  { id: "bottom", label: "Pin bottom", Icon: AlignEndVertical },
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
    // delay one tick so the same click that opened the popover doesn't close it
    const t = setTimeout(() => window.addEventListener("mousedown", onDown), 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      clearTimeout(t);
    };
  }, [onClose]);

  // Floated above the rect; centered on the rect's horizontal center.
  const POPOVER_W = 252;
  const center = left + width / 2;
  const px = Math.max(8, center - POPOVER_W / 2);
  const py = Math.max(8, top - 44);

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label="Anchor alignment"
      className="absolute z-30 flex items-center gap-0.5 rounded-md border border-border/70 bg-popover/95 p-1 shadow-md backdrop-blur"
      style={{ left: px, top: py, width: POPOVER_W }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-label={label}
            title={label}
            onClick={() => onChange(id)}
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
  );
}
