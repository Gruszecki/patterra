import { useMemo } from "react";
import {
  rowSegments,
  sideForRow,
  type SegmentCountMode,
  type SegmentSide,
} from "@/lib/segments";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  grid: (string | null)[][];
  rows: number;
  cols: number;
  cellW: number;
  cellH: number;
  mode: SegmentCountMode;
  side: SegmentSide;
  renderSide: SegmentSide;
  backgroundColor?: string | null;
}

// Renders count labels in a dedicated side column. Using normal grid flow
// instead of absolutely positioned rows lets the column grow to the widest row,
// so left-side labels do not get clipped when many segment badges are present.
export function RowSegmentCounts({
  grid,
  rows,
  cols,
  cellW,
  cellH,
  mode,
  side,
  renderSide,
  backgroundColor,
}: Props) {
  const { t } = useI18n();
  const perRow = useMemo(() => {
    if (mode === "off") return [];
    return Array.from({ length: rows }, (_, r) => rowSegments(grid[r], backgroundColor));
  }, [grid, rows, mode, backgroundColor]);

  if (mode === "off" || cellH < 8) return null;

  const fontPx = Math.max(9, Math.min(13, Math.round(cellH * 0.55)));
  const rowGap = Math.max(6, Math.round(cellW * 0.18));

  return (
    <div
      className="pointer-events-none shrink-0 self-start"
      style={{
        display: "grid",
        gridTemplateRows: `repeat(${rows}, ${cellH}px)`,
        width: "max-content",
        minWidth: Math.max(42, Math.round(cellW * 1.8)),
      }}
      aria-hidden
    >
      {perRow.map((segs, r) => {
        const rowSide = sideForRow(mode, side, r, rows);
        const visible = rowSide === renderSide;
        const ordered = segs;

        return (
          <div
            key={r}
            className="flex items-center"
            style={{
              height: cellH,
              justifyContent: renderSide === "right" ? "flex-start" : "flex-end",
              paddingLeft: renderSide === "right" ? rowGap : 0,
              paddingRight: renderSide === "left" ? rowGap : 0,
              gap: 4,
              fontSize: fontPx,
              lineHeight: 1,
              visibility: visible ? "visible" : "hidden",
            }}
          >
            {visible &&
              ordered.map((seg) => (
                <span
                  key={seg.start}
                  className="rounded-md border border-border/50 bg-card/85 px-1.5 py-0.5 font-mono font-medium text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm"
                  title={t.segments.stitchesTitle(seg.length)}
                  style={{
                    borderLeftColor: renderSide === "right" && seg.value ? seg.value : undefined,
                    borderRightColor: renderSide === "left" && seg.value ? seg.value : undefined,
                    borderLeftWidth: renderSide === "right" && seg.value ? 3 : undefined,
                    borderRightWidth: renderSide === "left" && seg.value ? 3 : undefined,
                  }}
                >
                  {seg.length}
                </span>
              ))}
          </div>
        );
      })}
    </div>
  );
}
