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
}

// Renders count labels for each contiguous color segment, positioned next to
// each row outside the grid bounds. The overlay lives INSIDE the zoomed grid
// container so it scales and pans together with the canvas.
export function RowSegmentCounts({ grid, rows, cols, cellW, cellH, mode, side }: Props) {
  // Precompute per-row segment lists. Cheap (O(rows*cols)) and recomputed only
  // when the grid reference changes (history commits create new arrays).
  const perRow = useMemo(() => {
    if (mode === "off") return [];
    return Array.from({ length: rows }, (_, r) => rowSegments(grid[r]));
  }, [grid, rows, mode]);

  if (mode === "off" || cellH < 8) return null;

  const gridW = cellW * cols;
  const gridH = cellH * rows;

  // Tighter labels at small zoom levels so they don't crowd the grid.
  const fontPx = Math.max(9, Math.min(13, Math.round(cellH * 0.55)));
  const gap = 6;

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ width: gridW, height: gridH }}
      aria-hidden
    >
      {perRow.map((segs, r) => {
        const rowSide = sideForRow(mode, side, r, rows);
        if (!rowSide) return null;
        const top = r * cellH;
        // Order segments so the closest one to the grid edge renders first.
        const ordered = rowSide === "right" ? segs : [...segs].reverse();
        return (
          <div
            key={r}
            className="absolute flex items-center"
            style={{
              top,
              height: cellH,
              [rowSide === "right" ? "left" : "right"]: gridW + gap,
              flexDirection: rowSide === "right" ? "row" : "row-reverse",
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
                  borderLeftColor: rowSide === "right" && seg.value ? seg.value : undefined,
                  borderRightColor: rowSide === "left" && seg.value ? seg.value : undefined,
                  borderLeftWidth: rowSide === "right" && seg.value ? 3 : undefined,
                  borderRightWidth: rowSide === "left" && seg.value ? 3 : undefined,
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
