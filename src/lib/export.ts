// Export a knitting pattern to PNG or PDF.
// Renders to an offscreen canvas at high resolution so the chart stays sharp
// when scaled into the PDF or saved as a PNG.

import { jsPDF } from "jspdf";
import { registerUnicodeFont, PDF_FONT_NAME } from "@/lib/pdf-font";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";
import { findSpanningRuns, getSymbol, isCustomSymbol, readableInk } from "@/lib/symbols";
import { SPANNING_SYMBOL_DRAWERS, SYMBOL_PATHS, FILLED_SYMBOLS, drawSpanningSymbol, drawSymbolById, isSpanningDraw } from "@/lib/symbol-paths";
import { rowSegments } from "@/lib/segments";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { sideForRow } from "@/lib/segments";
import { isNoStitch, drawNoStitchCell } from "@/lib/palette";
import { estimateColorName } from "@/lib/color-names";
import { DICTIONARIES, detectInitialLanguage } from "@/lib/i18n";
import { getStoredUnits, formatLengthPair } from "@/lib/units";

export interface ExportOptions {
  name: string;
  subtitle?: string;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols: (string | null)[][];
  guidelines: Guideline[];
  includeRowColLabels: boolean;
  includeGuidelines: boolean;
  includeSegmentCounts: boolean;
  includeLegend: boolean;
  includeGauge: boolean;
  /** Append a dedicated page that lists per-row stitch counts. PDF only. */
  includeStitchCountsPage?: boolean;
  /** Optional per-symbol-id descriptions appended next to the legend entry. */
  symbolDescriptions?: Record<string, string>;
  /** Optional user-provided names for each color hex (lowercase key). Replaces the hex in legend. */
  colorNames?: Record<string, string>;
  segmentMode: SegmentCountMode;
  segmentSide: SegmentSide;
  // Target cell size in pixels for the offscreen render.
  cellSizePx?: number;
  /** Replace each color with a unique symbol; render cells without color fills. */
  bwPrint?: boolean;
}

// Pool of distinct glyphs assigned to each unique color in B&W print mode.
const BW_COLOR_GLYPHS = [
  "○","●","△","▲","□","■","◇","◆","×","+",
  "✕","✦","☆","★","◐","◑","∞","¶","§","Δ",
  "Ω","Ψ","Φ","≈","∴","⊕","⊗","⊙","◧","◨",
];

export function collectUsedSymbolGlyphs(
  symbols: (string | null)[][] | undefined,
): Set<string> {
  const used = new Set<string>();
  if (!symbols) return used;
  for (const row of symbols) {
    if (!row) continue;
    for (const id of row) {
      if (!id || id === "empty") continue;
      const sym = getSymbol(id);
      if (sym?.glyph) used.add(sym.glyph);
    }
  }
  return used;
}

export function buildBwColorGlyphMap(
  grid: (string | null)[][],
  bg: string | undefined,
  reservedGlyphs?: Set<string>,
): Map<string, string> {
  const map = new Map<string, string>();
  const pool = reservedGlyphs && reservedGlyphs.size > 0
    ? BW_COLOR_GLYPHS.filter((g) => !reservedGlyphs.has(g))
    : BW_COLOR_GLYPHS;
  let i = 0;
  for (const row of grid) {
    if (!row) continue;
    for (const v of row) {
      if (!v || v === bg) continue;
      if (map.has(v)) continue;
      if (i >= pool.length) continue;
      map.set(v, pool[i++]);
    }
  }
  return map;
}

const DEFAULT_CELL_PX = 40;

interface RenderResult {
  canvas: HTMLCanvasElement;
  // Inner chart bounds within the canvas (after labels/segment gutters).
  chart: { x: number; y: number; w: number; h: number };
  cellW: number;
  cellH: number;
}

// ------------------- chart canvas -------------------

export function renderChartCanvas(opts: ExportOptions): RenderResult {
  const {
    config,
    grid,
    symbols,
    guidelines,
    includeRowColLabels,
    includeGuidelines,
    includeSegmentCounts,
    segmentMode,
    segmentSide,
  } = opts;
  const { rows, cols, stitchGauge, rowGauge } = config;
  const cellAspect = (10 / stitchGauge) / (10 / rowGauge); // w/h
  const cellPx = opts.cellSizePx ?? DEFAULT_CELL_PX;
  const cellW = cellPx;
  const cellH = cellPx / cellAspect;

  // Segment gutter sits closest to the chart; label numbers go OUTSIDE it
  // so the two never overlap. Measure the widest segment row so the gutter
  // is always large enough.
  const segFontPx = Math.max(9, Math.min(cellW, cellPx / cellAspect) * 0.55);
  const segPad =
    includeSegmentCounts && segmentMode !== "off"
      ? Math.max(80, cellW * 3, measureMaxSegmentWidth(grid, segFontPx) + 24)
      : 0;
  const labelPad = includeRowColLabels ? Math.max(28, Math.round(cellPx * 0.9)) : 0;

  // Only reserve gutter on sides that actually render segment counts.
  // "single" mode uses one side; "alt" uses both. "off" → no gutter.
  const usesLeft =
    includeSegmentCounts &&
    (segmentMode === "alt" || (segmentMode === "single" && segmentSide === "left"));
  const usesRight =
    includeSegmentCounts &&
    (segmentMode === "alt" || (segmentMode === "single" && segmentSide === "right"));
  const leftSegPad = usesLeft ? segPad : 0;
  const rightSegPad = usesRight ? segPad : 0;

  const chartW = cellW * cols;
  const chartH = cellH * rows;
  // Row numbers on both sides (bottom-up), column numbers on top and bottom
  // (right-to-left). Segment gutters live between chart and labels.
  // Trailing/leading 4px breathing space only when something is rendered on
  // that side; otherwise the chart sits flush against the canvas edge.
  const edgePadX = (labelPad > 0 || leftSegPad > 0 || rightSegPad > 0) ? 4 : 0;
  const edgePadY = labelPad > 0 ? 4 : 0;
  const totalW = labelPad + leftSegPad + chartW + rightSegPad + labelPad + edgePadX * 2;
  const totalH = labelPad + chartH + labelPad + edgePadY * 2;

  const canvas = document.createElement("canvas");
  // Cap pixel dimensions to avoid runaway memory on huge grids.
  const MAX_PX = 8000;
  const scale = Math.min(1, MAX_PX / Math.max(totalW, totalH));
  canvas.width = Math.max(1, Math.round(totalW * scale));
  canvas.height = Math.max(1, Math.round(totalH * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;

  // White background for printable export.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, totalW, totalH);

  const chartX = edgePadX + labelPad + leftSegPad;
  const chartY = edgePadY + labelPad;

  // Cell fills (skipped in B&W print mode — only the empty background remains).
  const emptyFill = config.backgroundColor || "#ffffff";
  ctx.fillStyle = emptyFill;
  ctx.fillRect(chartX, chartY, chartW, chartH);
  if (!opts.bwPrint) {
    for (let r = 0; r < rows; r++) {
      const row = grid[r];
      if (!row) continue;
      for (let c = 0; c < cols; c++) {
        const v = row[c];
        if (!v) continue;
        if (isNoStitch(v)) {
          drawNoStitchCell(ctx, chartX + c * cellW, chartY + r * cellH, cellW, cellH);
          continue;
        }
        ctx.fillStyle = v;
        ctx.fillRect(chartX + c * cellW, chartY + r * cellH, cellW, cellH);
      }
    }
  }
  const bwMap = opts.bwPrint ? buildBwColorGlyphMap(grid, emptyFill, collectUsedSymbolGlyphs(symbols)) : null;

  // Grid lines (high contrast for print).
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let c = 0; c <= cols; c++) {
    const x = Math.round(chartX + c * cellW) + 0.5;
    ctx.moveTo(x, chartY);
    ctx.lineTo(x, chartY + chartH);
  }
  for (let r = 0; r <= rows; r++) {
    const y = Math.round(chartY + r * cellH) + 0.5;
    ctx.moveTo(chartX, y);
    ctx.lineTo(chartX + chartW, y);
  }
  ctx.stroke();

  // Bold every-10 lines for readability.
  ctx.strokeStyle = "rgba(0,0,0,0.85)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let c = 0; c <= cols; c += 10) {
    const x = Math.round(chartX + c * cellW) + 0.5;
    ctx.moveTo(x, chartY);
    ctx.lineTo(x, chartY + chartH);
  }
  for (let r = 0; r <= rows; r += 10) {
    const y = Math.round(chartY + r * cellH) + 0.5;
    ctx.moveTo(chartX, y);
    ctx.lineTo(chartX + chartW, y);
  }
  // Outer border.
  ctx.strokeRect(chartX + 0.5, chartY + 0.5, chartW, chartH);
  ctx.stroke();

  // Symbols.
  const fontPx = Math.max(8, Math.min(cellW, cellH) * 0.7);
  ctx.font = `${fontPx}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = 0; r < rows; r++) {
    const srow = symbols[r];
    if (!srow) continue;
    const runs = findSpanningRuns(srow, isSpanningDraw);
    const spanned = new Set<number>();
    for (const run of runs) {
      let darkestBg: string | null = null;
      let darkestLum = Infinity;
      for (let c = run.c0; c <= run.c1; c++) {
        const bg = grid[r]?.[c] ?? config.backgroundColor;
        const m = /^#([0-9a-f]{6})$/i.exec(bg ?? "");
        let lum = 255;
        if (m) {
          const v = parseInt(m[1], 16);
          lum = 0.2126 * ((v >> 16) & 255) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255);
        }
        if (lum < darkestLum) { darkestLum = lum; darkestBg = bg ?? null; }
        spanned.add(c);
      }
      const ink = readableInk(darkestBg, "#111111");
      const x0 = chartX + run.c0 * cellW;
      const y0 = chartY + r * cellH;
      drawSpanningSymbol(ctx, run.id, x0, y0, (run.c1 - run.c0 + 1) * cellW, cellH, run.c1 - run.c0 + 1, ink);
    }
    for (let c = 0; c < cols; c++) {
      if (spanned.has(c)) continue;
      const sid = srow[c];
      if (!sid) continue;
      const sym = getSymbol(sid);
      if (!sym || (!sym.glyph && !sym.draw)) continue;
      const bg = grid[r]?.[c] ?? config.backgroundColor;
      const ink = readableInk(bg ?? null, "#111111");
      ctx.fillStyle = ink;
      const cellWPx = cellW;
      const cellHPx = cellH;
      const cx = chartX + c * cellWPx + cellWPx / 2;
      const cy = chartY + r * cellHPx + cellHPx / 2;
      if (sym.draw) {
        drawSymbolById(ctx, sym.draw, cx, cy, Math.min(cellWPx, cellHPx) * 0.78, ink);
        continue;
      }
      // Auto-shrink for long custom text up to 3 chars.
      let f = fontPx;
      if (sym.glyph.length > 1) f = fontPx * (sym.glyph.length === 2 ? 0.7 : 0.55);
      ctx.font = `${f}px ui-sans-serif, system-ui, sans-serif`;
      ctx.fillText(sym.glyph, cx, cy);
    }
  }

  // B&W color overlay: draw an assigned glyph in each colored cell that has
  // no pattern symbol of its own.
  if (bwMap && bwMap.size > 0) {
    const bwFont = Math.max(8, Math.min(cellW, cellH) * 0.7);
    ctx.font = `${bwFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#111111";
    for (let r = 0; r < rows; r++) {
      const grow = grid[r];
      const srow = symbols[r];
      if (!grow) continue;
      for (let c = 0; c < cols; c++) {
        const v = grow[c];
        if (!v || v === emptyFill) continue;
        if (srow && srow[c]) continue;
        const glyph = bwMap.get(v);
        if (!glyph) continue;
        ctx.fillText(glyph, chartX + c * cellW + cellW / 2, chartY + r * cellH + cellH / 2);
      }
    }
  }

  // Guidelines.
  if (includeGuidelines) {
    for (const g of guidelines) {
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 2;
      ctx.setLineDash(g.style === "dashed" ? [6, 4] : []);
      ctx.beginPath();
      ctx.moveTo(chartX + g.x0 * cellW, chartY + g.y0 * cellH);
      ctx.lineTo(chartX + g.x1 * cellW, chartY + g.y1 * cellH);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // Row/column labels — knitting convention: row 1 at the BOTTOM, column 1
  // at the RIGHT. Drawn on all four sides so the user can read them from
  // either edge. Numbers sit OUTSIDE the segment gutters.
  if (includeRowColLabels) {
    const labelFont = Math.max(9, Math.min(cellW, cellH) * 0.55);
    ctx.fillStyle = "#222";
    ctx.font = `${labelFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Column numbers — right-to-left.
    for (let c = 0; c < cols; c++) {
      const num = cols - c;
      const showAll = cellW >= 18;
      if (!showAll && num !== 1 && num !== cols && num % 5 !== 0) continue;
      const x = chartX + c * cellW + cellW / 2;
      ctx.fillText(String(num), x, labelPad / 2);
      ctx.fillText(String(num), x, chartY + chartH + labelPad / 2);
    }
    // Row numbers — bottom-to-top.
    for (let r = 0; r < rows; r++) {
      const num = rows - r;
      const showAll = cellH >= 18;
      if (!showAll && num !== 1 && num !== rows && num % 5 !== 0) continue;
      const y = chartY + r * cellH + cellH / 2;
      // Left edge of canvas (outside left seg gutter)
      ctx.fillText(String(num), edgePadX + labelPad / 2, y);
      // Right edge of canvas (outside right seg gutter)
      ctx.fillText(String(num), chartX + chartW + rightSegPad + labelPad / 2, y);
    }
  }

  // Segment counts.
  if (includeSegmentCounts && segmentMode !== "off") {
    const segFont = Math.max(9, Math.min(cellW, cellH) * 0.55);
    ctx.font = `${segFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    for (let r = 0; r < rows; r++) {
      const side = sideForRow(segmentMode, segmentSide, r, rows);
      if (!side) continue;
      const segs = rowSegments(grid[r], config.backgroundColor);
      // Knitting reads right-to-left on RS rows; we keep visual left→right
      // ordering for clarity — this matches what users see on screen.
      const yMid = chartY + r * cellH + cellH / 2;
      if (side === "right") {
        let x = chartX + chartW + 8;
        ctx.textAlign = "left";
        for (const s of segs) {
          const colorBox = segFont * 0.9;
          ctx.fillStyle = s.value || emptyFill;
          ctx.fillRect(x, yMid - colorBox / 2, colorBox, colorBox);
          ctx.strokeStyle = "rgba(0,0,0,0.5)";
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x + 0.5, yMid - colorBox / 2 + 0.5, colorBox, colorBox);
          ctx.fillStyle = "#222";
          ctx.fillText(String(s.length), x + colorBox + 4, yMid);
          const tw = ctx.measureText(String(s.length)).width;
          x += colorBox + 6 + tw + 8;
        }
      } else {
        let x = chartX - 8;
        ctx.textAlign = "right";
        // Render right-aligned, reading right→left so the row order matches.
        for (let i = segs.length - 1; i >= 0; i--) {
          const s = segs[i];
          const num = String(s.length);
          ctx.fillStyle = "#222";
          ctx.fillText(num, x, yMid);
          const tw = ctx.measureText(num).width;
          const colorBox = segFont * 0.9;
          const boxX = x - tw - 4 - colorBox;
          ctx.fillStyle = s.value || emptyFill;
          ctx.fillRect(boxX, yMid - colorBox / 2, colorBox, colorBox);
          ctx.strokeStyle = "rgba(0,0,0,0.5)";
          ctx.lineWidth = 0.5;
          ctx.strokeRect(boxX + 0.5, yMid - colorBox / 2 + 0.5, colorBox, colorBox);
          x = boxX - 8;
        }
      }
    }
  }

  return {
    canvas,
    chart: { x: chartX, y: chartY, w: chartW, h: chartH },
    cellW,
    cellH,
  };
}

// ------------------- PNG -------------------

export async function exportPng(opts: ExportOptions): Promise<void> {
  const { canvas } = renderChartCanvas(opts);
  const stamped = stampPngFooter(canvas);
  const dataUrl = stamped.toDataURL("image/png");
  triggerDownload(dataUrl, `${safeFilename(opts.name)}.png`);
}

// Compose a new canvas that includes the chart plus a "Designed with Patterra"
// footer below it. Keeps the chart pixel-perfect and only adds whitespace
// + a small caption underneath.
function stampPngFooter(src: HTMLCanvasElement): HTMLCanvasElement {
  const footerH = Math.max(28, Math.round(src.height * 0.025));
  const out = document.createElement("canvas");
  out.width = src.width;
  out.height = src.height + footerH;
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(src, 0, 0);
  const fontPx = Math.max(11, Math.round(footerH * 0.55));
  ctx.fillStyle = "#888";
  ctx.font = `${fontPx}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Designed with Patterra", out.width / 2, src.height + footerH / 2);
  return out;
}

// ------------------- Tiled chart renderer -------------------

interface TileBounds {
  c0: number; // inclusive
  c1: number; // exclusive
  r0: number;
  r1: number;
}

// Render a sub-region of the chart to a canvas, with row/col labels around
// the edges. Row numbers run bottom→top (knitting convention) and column
// numbers run right→left, restarting from 1 at the rightmost column of the
// FULL pattern (not the tile). Each tile shows the absolute numbers from
// the source pattern so users can locate where they are.
function renderTilePage(
  opts: ExportOptions,
  tile: TileBounds,
  cellPx: number,
): HTMLCanvasElement {
  const {
    config,
    grid,
    symbols,
    guidelines,
    includeRowColLabels,
    includeGuidelines,
    includeSegmentCounts,
    segmentMode,
    segmentSide,
  } = opts;
  const { stitchGauge, rowGauge, rows: totalRows, cols: totalCols } = config;
  const cellAspect = (10 / stitchGauge) / (10 / rowGauge);
  const cellW = cellPx;
  const cellH = cellPx / cellAspect;

  const tileCols = tile.c1 - tile.c0;
  const tileRows = tile.r1 - tile.r0;

  const labelPad = includeRowColLabels ? Math.max(28, Math.round(cellPx * 1.4)) : 0;
  // Segment counts gutter (between chart and label numbers) so the two
  // never overlap. Only reserve a gutter on sides that actually render
  // counts: "single" uses one side, "alt" uses both.
  const segFontPxForPad = Math.max(9, Math.min(cellW, cellPx / cellAspect) * 0.55);
  const maxTileSegWidth =
    includeSegmentCounts && segmentMode !== "off"
      ? measureMaxSegmentWidthInRange(
          grid,
          segFontPxForPad,
          tile.r0,
          tile.r1,
          tile.c0,
          tile.c1,
        )
      : 0;
  const segPadBase =
    includeSegmentCounts && segmentMode !== "off"
      ? Math.max(80, cellW * 3.2, maxTileSegWidth + 16)
      : 0;
  const usesLeft =
    includeSegmentCounts &&
    (segmentMode === "alt" || (segmentMode === "single" && segmentSide === "left"));
  const usesRight =
    includeSegmentCounts &&
    (segmentMode === "alt" || (segmentMode === "single" && segmentSide === "right"));
  const leftSegPad = usesLeft ? segPadBase : 0;
  const rightSegPad = usesRight ? segPadBase : 0;
  const chartW = cellW * tileCols;
  const chartH = cellH * tileRows;
  // Labels on top, bottom, left, right; segment gutters between chart & labels.
  const edgePadX = (labelPad > 0 || leftSegPad > 0 || rightSegPad > 0) ? 4 : 0;
  const edgePadY = labelPad > 0 ? 4 : 0;
  const totalW = labelPad + leftSegPad + chartW + rightSegPad + labelPad + edgePadX * 2;
  const totalH = labelPad + chartH + labelPad + edgePadY * 2;

  const canvas = document.createElement("canvas");
  const MAX_PX = 6000;
  const scale = Math.min(2, MAX_PX / Math.max(totalW, totalH));
  canvas.width = Math.max(1, Math.round(totalW * scale));
  canvas.height = Math.max(1, Math.round(totalH * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, totalW, totalH);

  const chartX = edgePadX + labelPad + leftSegPad;
  const chartY = edgePadY + labelPad;

  // Cell fills (skipped in B&W print mode).
  const emptyFill = config.backgroundColor || "#ffffff";
  ctx.fillStyle = emptyFill;
  ctx.fillRect(chartX, chartY, chartW, chartH);
  if (!opts.bwPrint) {
    for (let r = tile.r0; r < tile.r1; r++) {
      const row = grid[r];
      if (!row) continue;
      for (let c = tile.c0; c < tile.c1; c++) {
        const v = row[c];
        if (!v) continue;
        if (isNoStitch(v)) {
          drawNoStitchCell(ctx, chartX + (c - tile.c0) * cellW, chartY + (r - tile.r0) * cellH, cellW, cellH);
          continue;
        }
        ctx.fillStyle = v;
        ctx.fillRect(
          chartX + (c - tile.c0) * cellW,
          chartY + (r - tile.r0) * cellH,
          cellW,
          cellH,
        );
      }
    }
  }
  const bwMap = opts.bwPrint ? buildBwColorGlyphMap(grid, emptyFill, collectUsedSymbolGlyphs(symbols)) : null;

  // Grid lines.
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let c = 0; c <= tileCols; c++) {
    const x = Math.round(chartX + c * cellW) + 0.5;
    ctx.moveTo(x, chartY);
    ctx.lineTo(x, chartY + chartH);
  }
  for (let r = 0; r <= tileRows; r++) {
    const y = Math.round(chartY + r * cellH) + 0.5;
    ctx.moveTo(chartX, y);
    ctx.lineTo(chartX + chartW, y);
  }
  ctx.stroke();

  // Bold every-10 lines (aligned to absolute pattern grid).
  ctx.strokeStyle = "rgba(0,0,0,0.85)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let c = 0; c <= tileCols; c++) {
    // Column boundary corresponds to absolute index (tile.c0 + c) counted
    // from the right. Bold when that absolute boundary is a multiple of 10.
    const fromRight = totalCols - (tile.c0 + c);
    if (fromRight % 10 !== 0) continue;
    const x = Math.round(chartX + c * cellW) + 0.5;
    ctx.moveTo(x, chartY);
    ctx.lineTo(x, chartY + chartH);
  }
  for (let r = 0; r <= tileRows; r++) {
    const fromBottom = totalRows - (tile.r0 + r);
    if (fromBottom % 10 !== 0) continue;
    const y = Math.round(chartY + r * cellH) + 0.5;
    ctx.moveTo(chartX, y);
    ctx.lineTo(chartX + chartW, y);
  }
  ctx.stroke();
  ctx.strokeRect(chartX + 0.5, chartY + 0.5, chartW, chartH);

  // Symbols.
  const fontPx = Math.max(8, Math.min(cellW, cellH) * 0.7);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = tile.r0; r < tile.r1; r++) {
    const srow = symbols[r];
    if (!srow) continue;
    const runs = findSpanningRuns(srow, isSpanningDraw);
    const spanned = new Set<number>();
    for (const run of runs) {
      // Mark spanned columns within tile and skip runs that don't intersect.
      if (run.c1 < tile.c0 || run.c0 >= tile.c1) continue;
      for (let c = Math.max(run.c0, tile.c0); c <= Math.min(run.c1, tile.c1 - 1); c++) {
        spanned.add(c);
      }
      let darkestBg: string | null = null;
      let darkestLum = Infinity;
      for (let c = run.c0; c <= run.c1; c++) {
        const bg = grid[r]?.[c] ?? config.backgroundColor;
        const m = /^#([0-9a-f]{6})$/i.exec(bg ?? "");
        let lum = 255;
        if (m) {
          const v = parseInt(m[1], 16);
          lum = 0.2126 * ((v >> 16) & 255) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255);
        }
        if (lum < darkestLum) { darkestLum = lum; darkestBg = bg ?? null; }
      }
      const ink = readableInk(darkestBg, "#111111");
      const x0 = chartX + (run.c0 - tile.c0) * cellW;
      const y0 = chartY + (r - tile.r0) * cellH;
      drawSpanningSymbol(ctx, run.id, x0, y0, (run.c1 - run.c0 + 1) * cellW, cellH, run.c1 - run.c0 + 1, ink);
    }
    for (let c = tile.c0; c < tile.c1; c++) {
      if (spanned.has(c)) continue;
      const sid = srow[c];
      if (!sid) continue;
      const sym = getSymbol(sid);
      if (!sym || (!sym.glyph && !sym.draw)) continue;
      const bg = grid[r]?.[c] ?? config.backgroundColor;
      const ink = readableInk(bg ?? null, "#111111");
      ctx.fillStyle = ink;
      const cx = chartX + (c - tile.c0) * cellW + cellW / 2;
      const cy = chartY + (r - tile.r0) * cellH + cellH / 2;
      if (sym.draw) {
        drawSymbolById(ctx, sym.draw, cx, cy, Math.min(cellW, cellH) * 0.78, ink);
        continue;
      }
      let f = fontPx;
      if (sym.glyph.length > 1) f = fontPx * (sym.glyph.length === 2 ? 0.7 : 0.55);
      ctx.font = `${f}px ui-sans-serif, system-ui, sans-serif`;
      ctx.fillText(sym.glyph, cx, cy);
    }
  }

  // B&W color overlay for the tile.
  if (bwMap && bwMap.size > 0) {
    const bwFont = Math.max(8, Math.min(cellW, cellH) * 0.7);
    ctx.font = `${bwFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#111111";
    for (let r = tile.r0; r < tile.r1; r++) {
      const grow = grid[r];
      const srow = symbols[r];
      if (!grow) continue;
      for (let c = tile.c0; c < tile.c1; c++) {
        const v = grow[c];
        if (!v || v === emptyFill) continue;
        if (srow && srow[c]) continue;
        const glyph = bwMap.get(v);
        if (!glyph) continue;
        ctx.fillText(
          glyph,
          chartX + (c - tile.c0) * cellW + cellW / 2,
          chartY + (r - tile.r0) * cellH + cellH / 2,
        );
      }
    }
  }


  if (includeGuidelines) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(chartX, chartY, chartW, chartH);
    ctx.clip();
    for (const g of guidelines) {
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 2;
      ctx.setLineDash(g.style === "dashed" ? [6, 4] : []);
      ctx.beginPath();
      ctx.moveTo(chartX + (g.x0 - tile.c0) * cellW, chartY + (g.y0 - tile.r0) * cellH);
      ctx.lineTo(chartX + (g.x1 - tile.c0) * cellW, chartY + (g.y1 - tile.r0) * cellH);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Labels: numbers around all four sides.
  if (includeRowColLabels) {
    const labelFont = Math.max(10, Math.min(cellW, cellH) * 0.55);
    ctx.fillStyle = "#222";
    ctx.font = `${labelFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Column numbers — right-to-left.
    for (let c = tile.c0; c < tile.c1; c++) {
      const num = totalCols - c;
      const showAll = cellW >= 16;
      if (!showAll && num !== 1 && num !== totalCols && num % 5 !== 0) continue;
      const x = chartX + (c - tile.c0) * cellW + cellW / 2;
      ctx.fillText(String(num), x, chartY - labelPad / 2);
      ctx.fillText(String(num), x, chartY + chartH + labelPad / 2);
    }

    // Row numbers — bottom-to-top, outside the segment gutter.
    for (let r = tile.r0; r < tile.r1; r++) {
      const num = totalRows - r;
      const showAll = cellH >= 16;
      if (!showAll && num !== 1 && num !== totalRows && num % 5 !== 0) continue;
      const y = chartY + (r - tile.r0) * cellH + cellH / 2;
      ctx.fillText(String(num), edgePadX + labelPad / 2, y);
      ctx.fillText(String(num), chartX + chartW + rightSegPad + labelPad / 2, y);
    }
  }

  // Segment counts (between chart and outer label numbers).
  if (includeSegmentCounts && segmentMode !== "off" && (leftSegPad > 0 || rightSegPad > 0)) {
    const segFont = Math.max(9, Math.min(cellW, cellH) * 0.55);
    ctx.font = `${segFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    const emptyFill = config.backgroundColor || "#ffffff";
    for (let r = tile.r0; r < tile.r1; r++) {
      // Use absolute row index relative to the FULL pattern so alternating
      // sides remain consistent across tiles.
      const side = sideForRow(segmentMode, segmentSide, r, totalRows);
      if (!side) continue;
      // Only count stitches that appear in THIS tile so each page's counts
      // match what's visually shown on the page.
      const rowSlice = grid[r]?.slice(tile.c0, tile.c1);
      const segs = rowSegments(rowSlice, config.backgroundColor);
      const yMid = chartY + (r - tile.r0) * cellH + cellH / 2;
      if (side === "right") {
        let x = chartX + chartW + 6;
        ctx.textAlign = "left";
        const maxX = chartX + chartW + rightSegPad - 4;
        for (const s of segs) {
          const colorBox = segFont * 0.9;
          const num = String(s.length);
          const tw = ctx.measureText(num).width;
          const advance = colorBox + 4 + tw + 6;
          if (x + advance > maxX) break;
          ctx.fillStyle = s.value || emptyFill;
          ctx.fillRect(x, yMid - colorBox / 2, colorBox, colorBox);
          ctx.strokeStyle = "rgba(0,0,0,0.5)";
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x + 0.5, yMid - colorBox / 2 + 0.5, colorBox, colorBox);
          ctx.fillStyle = "#222";
          ctx.fillText(num, x + colorBox + 4, yMid);
          x += advance;
        }
      } else {
        let x = chartX - 6;
        ctx.textAlign = "right";
        const minX = chartX - leftSegPad + 4;
        for (let i = segs.length - 1; i >= 0; i--) {
          const s = segs[i];
          const num = String(s.length);
          const tw = ctx.measureText(num).width;
          const colorBox = segFont * 0.9;
          const boxX = x - tw - 4 - colorBox;
          if (boxX < minX) break;
          ctx.fillStyle = "#222";
          ctx.fillText(num, x, yMid);
          ctx.fillStyle = s.value || emptyFill;
          ctx.fillRect(boxX, yMid - colorBox / 2, colorBox, colorBox);
          ctx.strokeStyle = "rgba(0,0,0,0.5)";
          ctx.lineWidth = 0.5;
          ctx.strokeRect(boxX + 0.5, yMid - colorBox / 2 + 0.5, colorBox, colorBox);
          x = boxX - 6;
        }
      }
    }
  }

  return canvas;
}

async function renderTiledChart(
  pdf: jsPDF,
  opts: ExportOptions,
  layout: { margin: number; pageW: number; pageH: number; startY: number },
): Promise<void> {
  const { margin, pageW, pageH, startY } = layout;
  const { rows: totalRows, cols: totalCols } = opts.config;

  // Reserve a strip for a small per-tile caption.
  const captionH = 14;

  // Choose cell size so each tile fits comfortably on the page.
  // Aim for ~16-22pt per cell — readable, plenty of room for symbols.
  const targetCellPt = 18;

  // Available area on FIRST page (after header) and subsequent pages.
  const firstAvailH = pageH - startY - margin - captionH;
  const restAvailH = pageH - margin * 2 - captionH;
  const availW = pageW - margin * 2;

  // Label gutter in pt — must match what renderTilePage reserves visually.
  // Each tile uses labelPad + segPad on each side plus the chart.
  const labelPadPt = opts.includeRowColLabels ? Math.max(20, targetCellPt * 1.4) : 0;
  const segPadPt =
    opts.includeSegmentCounts && opts.segmentMode !== "off"
      ? Math.max(80, targetCellPt * 3.2)
      : 0;
  const sidePadPt = labelPadPt + segPadPt;
  const cellAspect = (10 / opts.config.stitchGauge) / (10 / opts.config.rowGauge);
  const cellWPt = targetCellPt;
  const cellHPt = targetCellPt / cellAspect;

  const tileColsMax = Math.max(
    8,
    Math.floor((availW - sidePadPt * 2 - 8) / cellWPt),
  );
  const tileRowsMaxFirst = Math.max(
    8,
    Math.floor((firstAvailH - labelPadPt * 2 - 8) / cellHPt),
  );
  const tileRowsMaxRest = Math.max(
    8,
    Math.floor((restAvailH - labelPadPt * 2 - 8) / cellHPt),
  );

  // Build list of tiles. Walk rows top→bottom, cols left→right (reading order
  // on the printed page). Even though knitters read right→left, the page
  // layout itself goes top-left → bottom-right.
  const tiles: TileBounds[] = [];
  let r = 0;
  let firstPage = true;
  while (r < totalRows) {
    const rowsThisPage = firstPage ? tileRowsMaxFirst : tileRowsMaxRest;
    const r1 = Math.min(totalRows, r + rowsThisPage);
    let c = 0;
    while (c < totalCols) {
      const c1 = Math.min(totalCols, c + tileColsMax);
      tiles.push({ r0: r, r1, c0: c, c1 });
      c = c1;
    }
    r = r1;
    firstPage = false;
  }

  // Group tiles by their row band so all horizontal slices of one band sit on
  // the same page when they fit; otherwise each tile gets its own page.
  // Simpler approach: one tile per page (always clear and predictable).
  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    const isFirst = i === 0;
    if (!isFirst) pdf.addPage();
    const yTop = isFirst ? startY : margin;
    const availH = pageH - yTop - margin - captionH;

    // Render tile canvas at high DPI.
    const canvas = renderTilePage(opts, tile, Math.max(28, targetCellPt * 2));
    const aspect = canvas.width / canvas.height;
    let drawW = availW;
    let drawH = drawW / aspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * aspect;
    }
    const drawX = margin + (availW - drawW) / 2;
    const drawY = yTop;
    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", drawX, drawY, drawW, drawH, undefined, "FAST");

    // Caption: which part of the pattern is shown.
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(90);
    // Display columns in right-to-left numbering.
    const colHi = totalCols - tile.c0;
    const colLo = totalCols - (tile.c1 - 1);
    const rowHi = totalRows - tile.r0;
    const rowLo = totalRows - (tile.r1 - 1);
    const caption = `Page ${i + 1} of ${tiles.length}  ·  cols ${colHi}–${colLo}  ·  rows ${rowLo}–${rowHi}`;
    pdf.text(caption, pageW / 2, drawY + drawH + 10, { align: "center" });
    pdf.setTextColor(0);
  }
}

// ------------------- PDF -------------------

interface UsedSymbol {
  id: string;
  label: string;
  glyph: string;
  name: string;
  draw?: string;
}

function collectUsedSymbols(symbols: (string | null)[][]): UsedSymbol[] {
  const seen = new Map<string, UsedSymbol>();
  for (const row of symbols) {
    for (const id of row) {
      if (!id) continue;
      if (seen.has(id)) continue;
      const sym = getSymbol(id);
      if (!sym || (!sym.glyph && !sym.draw)) continue;
      seen.set(id, {
        id,
        label: sym.label,
        glyph: sym.glyph,
        name: isCustomSymbol(id) ? "Custom symbol" : sym.name,
        draw: sym.draw,
      });
    }
  }
  return Array.from(seen.values());
}

function collectUsedColors(grid: (string | null)[][]): string[] {
  const set = new Set<string>();
  for (const row of grid) for (const v of row) if (v) set.add(v);
  return Array.from(set);
}

export async function exportPdf(opts: ExportOptions): Promise<void> {
  const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  // Embed a Unicode font so Polish (and other extended-Latin) characters
  // render correctly in titles, captions, legends, and the stitch-counts page.
  await registerUnicodeFont(pdf);
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 36;
  let y = margin;

  // Header.
  pdf.setFont(PDF_FONT_NAME, "bold");
  pdf.setFontSize(20);
  pdf.text(opts.name || "Untitled pattern", margin, y + 4);
  y += 22;

  if (opts.subtitle && opts.subtitle.trim()) {
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(11);
    pdf.setTextColor(80);
    const wrapped = pdf.splitTextToSize(opts.subtitle.trim(), pageW - margin * 2);
    pdf.text(wrapped, margin, y);
    y += wrapped.length * 14;
    pdf.setTextColor(0);
  }

  // Gauge & dimensions line.
  if (opts.includeGauge) {
    const { stitchGauge, rowGauge, rows, cols } = opts.config;
    const widthCm = (cols / stitchGauge) * 10;
    const heightCm = (rows / rowGauge) * 10;
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(60);
    const units = getStoredUnits();
    const gaugeUnit = units === "in" ? "in" : "10 cm";
    const line = `Gauge: ${stitchGauge} sts × ${rowGauge} rows / ${gaugeUnit}  ·  Pattern: ${cols} sts × ${rows} rows  ·  ${formatLengthPair(widthCm, heightCm, units)}`;
    pdf.text(line, margin, y);
    y += 16;
    pdf.setTextColor(0);
  }

  y += 6;
  pdf.setDrawColor(220);
  pdf.line(margin, y, pageW - margin, y);
  y += 14;

  // --- Chart (tiled across pages if needed) ---
  await renderTiledChart(pdf, opts, { margin, pageW, pageH, startY: y });

  // --- Legend & colors (always on a fresh page after tiled chart) ---
  const usedSymbols = opts.includeLegend ? collectUsedSymbols(opts.symbols) : [];
  const gridColors = opts.includeLegend ? collectUsedColors(opts.grid) : [];
  const bgColor = opts.config.backgroundColor;
  const usedColors = (() => {
    const list = opts.includeLegend && bgColor ? [bgColor, ...gridColors] : gridColors;
    const seen = new Set<string>();
    return list.filter((c) => {
      const k = c.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  })();
  const needsLegend = usedSymbols.length > 0 || usedColors.length > 0;

  if (needsLegend) {
    pdf.addPage();
    y = margin;
    pdf.setFont(PDF_FONT_NAME, "bold");
    pdf.setFontSize(13);
    pdf.text("Legend", margin, y);
    y += 16;
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(10);

    if (usedColors.length > 0) {
      pdf.setFont(PDF_FONT_NAME, "bold");
      pdf.text(opts.bwPrint ? "Colors (symbols)" : "Colors", margin, y);
      y += 12;
      pdf.setFont(PDF_FONT_NAME, "normal");
      const sw = 14;
      const gap = 6;
      const lineH = 12;
      const rowGap = 4;
      const textMaxW = Math.max(20, pageW - margin * 2 - sw - gap);
      const bwMap = opts.bwPrint
        ? buildBwColorGlyphMap(opts.grid, opts.config.backgroundColor, collectUsedSymbolGlyphs(opts.symbols))
        : null;
      const lang = detectInitialLanguage();
      const baseLabels = usedColors.map((c) => {
        const cn = opts.colorNames?.[c.toLowerCase()]?.trim();
        return (
          cn ||
          (isNoStitch(c)
            ? DICTIONARIES[lang].palette.noStitch
            : estimateColorName(c, lang)) ||
          c.toUpperCase()
        );
      });
      const totals = new Map<string, number>();
      for (const l of baseLabels) totals.set(l.toLowerCase(), (totals.get(l.toLowerCase()) ?? 0) + 1);
      const counters = new Map<string, number>();
      const labels = baseLabels.map((l) => {
        const k = l.toLowerCase();
        if ((totals.get(k) ?? 0) < 2) return l;
        const n = (counters.get(k) ?? 0) + 1;
        counters.set(k, n);
        return `${l} ${n}`;
      });
      for (let ci = 0; ci < usedColors.length; ci++) {
        const c = usedColors[ci];
        const label = labels[ci];
        const lines = pdf.splitTextToSize(label, textMaxW) as string[];
        const rowH = Math.max(sw, lines.length * lineH);
        if (y + rowH > pageH - margin) {
          pdf.addPage();
          y = margin;
        }
        const x = margin;
        if (opts.bwPrint) {
          pdf.setFillColor(255, 255, 255);
          pdf.setDrawColor(120);
          pdf.rect(x, y, sw, sw, "FD");
          const glyph = bwMap?.get(c) ?? "";
          if (glyph) {
            pdf.setTextColor(0);
            pdf.text(glyph, x + sw / 2, y + sw - 3, { align: "center" });
          }
        } else {
          const rgb = hexToRgb(c) ?? { r: 200, g: 200, b: 200 };
          pdf.setFillColor(rgb.r, rgb.g, rgb.b);
          pdf.setDrawColor(120);
          pdf.rect(x, y, sw, sw, "FD");
        }
        pdf.setTextColor(40);
        pdf.text(lines, x + sw + gap, y + sw - 3);
        y += rowH + rowGap;
      }
      y += 18;
      pdf.setTextColor(0);
    }

    if (usedSymbols.length > 0) {
      if (y > pageH - margin - 40) {
        pdf.addPage();
        y = margin;
      }
      pdf.setFont(PDF_FONT_NAME, "bold");
      pdf.text("Symbols", margin, y);
      y += 12;
      pdf.setFont(PDF_FONT_NAME, "normal");
      const baseRowH = 18;
      const colW = pageW - margin * 2;
      let cursorY = y;
      for (const s of usedSymbols) {
        const isSpan = !!(s.draw && SPANNING_SYMBOL_DRAWERS[s.draw]);
        const boxW = isSpan ? 32 : 16;
        const x = margin;
        const textX = x + boxW + 6;
        const textMaxW = colW - (boxW + 6) - 4;
        const desc = opts.symbolDescriptions?.[s.id]?.trim();
        const fullText = desc ? `${s.label} — ${desc}` : `${s.label} — ${s.name}`;
        const lines = pdf.splitTextToSize(fullText, Math.max(20, textMaxW)) as string[];
        const textH = lines.length * 12;
        const rowH = Math.max(baseRowH, textH + 4);
        if (cursorY + rowH > pageH - margin) {
          pdf.addPage();
          cursorY = margin;
        }
        const yy = cursorY;
        pdf.setDrawColor(180);
        pdf.rect(x, yy, boxW, 14);
        if (s.draw && SYMBOL_PATHS[s.draw]) {
          const segs = SYMBOL_PATHS[s.draw];
          const pad = 2;
          const sz = 14 - pad * 2;
          const ox = x + (16 - sz) / 2;
          const oy = yy + (14 - sz) / 2;
          pdf.setDrawColor(0);
          pdf.setLineWidth(0.9);
          if (FILLED_SYMBOLS.has(s.draw)) {
            pdf.setFillColor(0, 0, 0);
            const pts: Array<[number, number]> = segs.map((seg) => [
              ox + seg.x1 * sz,
              oy + seg.y1 * sz,
            ]);
            const start = pts[0];
            const lines = pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]] as [number, number]);
            pdf.lines(lines, start[0], start[1], [1, 1], "F", true);
          } else {
            for (const seg of segs) {
              pdf.line(ox + seg.x1 * sz, oy + seg.y1 * sz, ox + seg.x2 * sz, oy + seg.y2 * sz);
            }
          }
          pdf.setLineWidth(0.2);
        } else if (isSpan && s.draw) {
          const segs = SPANNING_SYMBOL_DRAWERS[s.draw](2);
          const padX = 2, padY = 2;
          const w = boxW - padX * 2;
          const h = 14 - padY * 2;
          const ox = x + padX;
          const oy = yy + padY;
          pdf.setDrawColor(0);
          pdf.setLineWidth(0.9);
          pdf.setLineCap("round");
          for (const seg of segs) {
            pdf.line(ox + (seg.x1 / 2) * w, oy + seg.y1 * h, ox + (seg.x2 / 2) * w, oy + seg.y2 * h);
          }
          pdf.setLineWidth(0.2);
          pdf.setLineCap("butt");
        } else {
          pdf.text(s.glyph, x + boxW / 2, yy + 11, { align: "center" });
        }
        pdf.text(lines, textX, yy + 11);
        cursorY += rowH;
      }
      y = cursorY + 8;
    }
  }

  // --- Stitch counts page (one entry per row) ---
  if (opts.includeStitchCountsPage) {
    renderStitchCountsPage(pdf, opts, { margin, pageW, pageH });
  }

  addBrandFooterToAllPages(pdf);
  pdf.save(`${safeFilename(opts.name)}.pdf`);
}

// Stamp "Designed with Patterra" at the bottom-center of every PDF page.
function addBrandFooterToAllPages(pdf: jsPDF): void {
  const total = pdf.getNumberOfPages();
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  for (let i = 1; i <= total; i++) {
    pdf.setPage(i);
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(140);
    pdf.text("Designed with Patterra", pageW / 2, pageH - 14, { align: "center" });
    pdf.setTextColor(0);
  }
}

function renderStitchCountsPage(
  pdf: jsPDF,
  opts: ExportOptions,
  layout: { margin: number; pageW: number; pageH: number },
): void {
  const { margin, pageW, pageH } = layout;
  const { grid, config } = opts;
  const { rows: totalRows } = config;

  pdf.addPage();
  let y = margin;
  pdf.setFont(PDF_FONT_NAME, "bold");
  pdf.setFontSize(13);
  pdf.text("Stitch counts per row", margin, y);
  y += 18;
  pdf.setFont(PDF_FONT_NAME, "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(60);
  pdf.text("Rows are listed bottom-up (row 1 = bottom). Each row reads left → right.", margin, y);
  y += 14;
  pdf.setTextColor(0);

  const bwMap = opts.bwPrint
    ? buildBwColorGlyphMap(grid, config.backgroundColor, collectUsedSymbolGlyphs(opts.symbols))
    : null;

  const lineH = 16;
  const swatch = 9;
  // Measure widest "Row N" label so swatches never overlap row numbers.
  pdf.setFont(PDF_FONT_NAME, "bold");
  pdf.setFontSize(10);
  const maxLabel = `Row ${totalRows}`;
  const labelW = pdf.getTextWidth(maxLabel) + 10;
  pdf.setFont(PDF_FONT_NAME, "normal");
  const innerX = margin + labelW;
  const maxX = pageW - margin;

  // Iterate from bottom row upward (knitting convention: row 1 first).
  for (let r = totalRows - 1; r >= 0; r--) {
    if (y + lineH > pageH - margin) {
      pdf.addPage();
      y = margin;
    }
    const rowNum = totalRows - r;
    const segs = rowSegments(grid[r], config.backgroundColor);

    pdf.setFont(PDF_FONT_NAME, "bold");
    pdf.setFontSize(10);
    pdf.text(`Row ${rowNum}`, margin, y + swatch);
    pdf.setFont(PDF_FONT_NAME, "normal");

    if (segs.length === 0) {
      pdf.setTextColor(140);
      pdf.text("—", innerX, y + swatch);
      pdf.setTextColor(0);
      y += lineH;
      continue;
    }

    // Render left→right.
    let x = innerX;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const num = String(s.length);
      const tw = pdf.getTextWidth(num);
      const advance = swatch + 4 + tw + 10;
      if (x + advance > maxX) {
        // Wrap to next line, indented.
        y += lineH;
        if (y + lineH > pageH - margin) {
          pdf.addPage();
          y = margin;
        }
        x = innerX;
      }
      if (bwMap) {
        const glyph = bwMap.get(s.value || "") || "·";
        pdf.setTextColor(0);
        const gw = pdf.getTextWidth(glyph);
        pdf.text(glyph, x + (swatch - gw) / 2, y + swatch);
      } else {
        const rgb = hexToRgb(s.value || config.backgroundColor || "#ffffff") ?? { r: 230, g: 230, b: 230 };
        pdf.setFillColor(rgb.r, rgb.g, rgb.b);
        pdf.setDrawColor(120);
        pdf.rect(x, y + 1, swatch, swatch, "FD");
      }
      pdf.setFillColor(0, 0, 0);
      pdf.setTextColor(0);
      pdf.text(num, x + swatch + 3, y + swatch);
      x += advance;
    }
    y += lineH;
  }
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function safeFilename(name: string): string {
  // Keep Unicode letters/numbers (e.g. Polish ŻÓŁĆ) and basic separators.
  // Strip only characters that are unsafe in filenames across OSes.
  return (
    (name || "pattern")
      .replace(/[\\/:*?"<>|\x00-\x1f]/g, "")
      .trim()
      .replace(/\s+/g, "_") || "pattern"
  );
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Estimate the maximum horizontal space (in px) needed to draw the
// segment-count gutter for any row, so we can size the gutter to avoid
// overlapping the row-number labels.
function measureMaxSegmentWidth(grid: (string | null)[][], fontPx: number): number {
  return measureMaxSegmentWidthInRange(grid, fontPx, 0, grid.length, 0, grid[0]?.length ?? 0);
}

function measureMaxSegmentWidthInRange(
  grid: (string | null)[][],
  fontPx: number,
  r0: number,
  r1: number,
  c0: number,
  c1: number,
): number {
  const colorBox = fontPx * 0.9;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  if (!ctx) return 0;
  ctx.font = `${fontPx}px ui-sans-serif, system-ui, sans-serif`;
  let max = 0;
  for (let r = r0; r < r1; r++) {
    const row = grid[r];
    if (!row) continue;
    const slice = row.slice(c0, c1);
    const segs = rowSegments(slice);
    if (!segs.length) continue;
    let w = 8;
    for (const s of segs) {
      const tw = ctx.measureText(String(s.length)).width;
      w += colorBox + 4 + tw + 8;
    }
    if (w > max) max = w;
  }
  return max;
}
