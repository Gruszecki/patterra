import { useMemo } from "react";
import {
  rowSegments,
  sideForRow,
  type SegmentCountMode,
  type SegmentSide,
} from "@/lib/segments";

interface Props {
  grid: (string | null)[][];
  rows: number;
  cols: number;
  cellW: number;
  cellH: number;
  mode: SegmentCountMode;
  side: SegmentSide;
  /** Which side this column should render. Each side gets its own column so
   *  scrolling/zoom never clips the labels. */
  renderSide: SegmentSide;
}

// Renders count labels for one side of the grid. Two instances are mounted
// (one left, one right) as siblings of the canvas wrapper so labels live in
// the natural document flow and are never clipped by scroll containers.
export function RowSegmentCounts({
  grid,
  rows,
  cols,
  cellW,
  cellH,
  mode,
  side,
  renderSide,
}: Props) {
  const perRow = useMemo(() => {
    if (mode === "off") return [];
    return Array.from({ length: rows }, (_, r) => rowSegments(grid[r]));
  }, [grid, rows, mode]);

  if (mode === "off" || cellH < 8) return null;

  const fontPx = Math.max(9, Math.min(13, Math.round(cellH * 0.55)));
  const gridH = cellH * rows;
  // Reserve a sensible width per side; long counts wrap naturally otherwise.
  const colWidth = Math.max(48, Math.min(220, cellW * Math.min(cols, 6)));

  return (
    <div
      className="pointer-events-none relative shrink-0 self-start"
      style={{ width: colWidth, height: gridH }}
      aria-hidden
    >
      {perRow.map((segs, r) => {
        const rowSide = sideForRow(mode, side, r, rows);
        if (rowSide !== renderSide) return null;
        const top = r * cellH;
        // Closest segment to the grid edge renders first.
        const ordered = renderSide === "right" ? segs : [...segs].reverse();
        return (
          <div
            key={r}
            className="absolute flex items-center"
            style={{
              top,
              height: cellH,
              [renderSide === "right" ? "left" : "right"]: 6,
              flexDirection: renderSide === "right" ? "row" : "row-reverse",
              gap: 4,
              fontSize: fontPx,
              lineHeight: 1,
            }}
          >
            {ordered.map((seg) => (
              <span
                key={seg.start}
                className="rounded-md border border-border/50 bg-card/85 px-1.5 py-0.5 font-mono font-medium text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm"
                title={`${seg.length} stitches`}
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
