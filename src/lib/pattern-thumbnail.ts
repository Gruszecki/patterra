import type { SavedPattern } from "@/lib/patterns";
import { isNoStitch, drawNoStitchCell } from "@/lib/palette";

/**
 * Render a small color-only preview of a saved pattern as a PNG data URL.
 * Pure cells (background + colored stitches), no labels, symbols, or gutters.
 * Returns "" on the server (no document available).
 */
export function renderPatternThumbnail(
  pattern: Pick<SavedPattern, "config" | "grid">,
  maxPx = 240,
): string {
  if (typeof document === "undefined") return "";

  const { config, grid } = pattern;
  const rows = config.rows;
  const cols = config.cols;
  if (!rows || !cols) return "";

  // Cell aspect ratio derived from gauge (width/height of one stitch).
  const stitchW = 10 / Math.max(1, config.stitchGauge);
  const stitchH = 10 / Math.max(1, config.rowGauge);
  const cellAspect = stitchW / stitchH;

  // Total chart aspect (w/h).
  const chartAspect = (cols * cellAspect) / rows;

  // Fit within maxPx × maxPx.
  let width: number;
  let height: number;
  if (chartAspect >= 1) {
    width = maxPx;
    height = Math.max(1, Math.round(maxPx / chartAspect));
  } else {
    height = maxPx;
    width = Math.max(1, Math.round(maxPx * chartAspect));
  }

  const cellW = width / cols;
  const cellH = height / rows;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background.
  ctx.fillStyle = config.backgroundColor || "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Cells. Grid is row-major; row 0 is the top of the chart.
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    if (!row) continue;
    const y = r * cellH;
    for (let c = 0; c < cols; c++) {
      const color = row[c];
      if (!color) continue;
      const x = c * cellW;
      // "No stitch" areas keep their soft hatched look in the Library card.
      if (isNoStitch(color)) {
        drawNoStitchCell(ctx, Math.floor(x), Math.floor(y), Math.ceil(cellW) + 1, Math.ceil(cellH) + 1);
        continue;
      }
      ctx.fillStyle = color;
      // +1 to avoid hairline gaps between cells from sub-pixel rounding.
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cellW) + 1, Math.ceil(cellH) + 1);
    }
  }

  return canvas.toDataURL("image/png");
}
