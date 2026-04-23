// Export a knitting pattern to PNG or PDF.
// Renders to an offscreen canvas at high resolution so the chart stays sharp
// when scaled into the PDF or saved as a PNG.

import { jsPDF } from "jspdf";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";
import { getSymbol, isCustomSymbol, readableInk } from "@/lib/symbols";
import { rowSegments } from "@/lib/segments";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { sideForRow } from "@/lib/segments";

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
  segmentMode: SegmentCountMode;
  segmentSide: SegmentSide;
  // Target cell size in pixels for the offscreen render.
  cellSizePx?: number;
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

  const labelPad = includeRowColLabels ? Math.max(28, Math.round(cellPx * 0.9)) : 0;
  const segPad = includeSegmentCounts && segmentMode !== "off" ? Math.max(60, cellW * 3) : 0;

  // Margins for both sides — segments may show on either side.
  const leftSegPad = segPad;
  const rightSegPad = segPad;

  const chartW = cellW * cols;
  const chartH = cellH * rows;
  const totalW = labelPad + leftSegPad + chartW + rightSegPad + 8;
  const totalH = labelPad + chartH + 8;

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

  const chartX = labelPad + leftSegPad;
  const chartY = labelPad;

  // Cell fills.
  const emptyFill = config.backgroundColor || "#ffffff";
  ctx.fillStyle = emptyFill;
  ctx.fillRect(chartX, chartY, chartW, chartH);
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    if (!row) continue;
    for (let c = 0; c < cols; c++) {
      const v = row[c];
      if (!v) continue;
      ctx.fillStyle = v;
      ctx.fillRect(chartX + c * cellW, chartY + r * cellH, cellW, cellH);
    }
  }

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
    for (let c = 0; c < cols; c++) {
      const sid = srow[c];
      if (!sid) continue;
      const sym = getSymbol(sid);
      if (!sym || !sym.glyph) continue;
      const bg = grid[r]?.[c] ?? config.backgroundColor;
      ctx.fillStyle = readableInk(bg ?? null, "#111111");
      const cellWPx = cellW;
      const cellHPx = cellH;
      // Auto-shrink for long custom text up to 3 chars.
      let f = fontPx;
      if (sym.glyph.length > 1) f = fontPx * (sym.glyph.length === 2 ? 0.7 : 0.55);
      ctx.font = `${f}px ui-sans-serif, system-ui, sans-serif`;
      ctx.fillText(
        sym.glyph,
        chartX + c * cellWPx + cellWPx / 2,
        chartY + r * cellHPx + cellHPx / 2,
      );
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

  // Row/column labels.
  if (includeRowColLabels) {
    const labelFont = Math.max(9, Math.min(cellW, cellH) * 0.55);
    ctx.fillStyle = "#222";
    ctx.font = `${labelFont}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Column numbers along the top, every 5 + first/last.
    for (let c = 0; c < cols; c++) {
      const showAll = cellW >= 18;
      if (!showAll && c !== 0 && c !== cols - 1 && (c + 1) % 5 !== 0) continue;
      ctx.fillText(String(c + 1), chartX + c * cellW + cellW / 2, chartY - labelPad / 2);
    }
    // Row numbers — knitting convention: row 1 at the BOTTOM.
    ctx.textAlign = "center";
    for (let r = 0; r < rows; r++) {
      const rowNumber = rows - r;
      const showAll = cellH >= 18;
      if (!showAll && rowNumber !== 1 && rowNumber !== rows && rowNumber % 5 !== 0) continue;
      ctx.fillText(String(rowNumber), chartX - labelPad / 2 + 4, chartY + r * cellH + cellH / 2);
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
      const segs = rowSegments(grid[r]);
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
  const dataUrl = canvas.toDataURL("image/png");
  triggerDownload(dataUrl, `${safeFilename(opts.name)}.png`);
}

// ------------------- PDF -------------------

interface UsedSymbol {
  id: string;
  label: string;
  glyph: string;
  name: string;
}

function collectUsedSymbols(symbols: (string | null)[][]): UsedSymbol[] {
  const seen = new Map<string, UsedSymbol>();
  for (const row of symbols) {
    for (const id of row) {
      if (!id) continue;
      if (seen.has(id)) continue;
      const sym = getSymbol(id);
      if (!sym || !sym.glyph) continue;
      seen.set(id, {
        id,
        label: sym.label,
        glyph: sym.glyph,
        name: isCustomSymbol(id) ? "Custom symbol" : sym.name,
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
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 36;
  let y = margin;

  // Header.
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text(opts.name || "Untitled pattern", margin, y + 4);
  y += 22;

  if (opts.subtitle && opts.subtitle.trim()) {
    pdf.setFont("helvetica", "normal");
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
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(60);
    const line = `Gauge: ${stitchGauge} sts × ${rowGauge} rows / 10 cm  ·  Pattern: ${cols} sts × ${rows} rows  ·  ${widthCm.toFixed(1)} × ${heightCm.toFixed(1)} cm`;
    pdf.text(line, margin, y);
    y += 16;
    pdf.setTextColor(0);
  }

  y += 6;
  pdf.setDrawColor(220);
  pdf.line(margin, y, pageW - margin, y);
  y += 14;

  // --- Chart ---
  const { canvas } = renderChartCanvas(opts);
  // Available area on the first page.
  const reservedBelow = 0; // chart can fill the page
  const availW = pageW - margin * 2;
  const availH = pageH - y - margin - reservedBelow;
  const aspect = canvas.width / canvas.height;
  let drawW = availW;
  let drawH = drawW / aspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * aspect;
  }
  const drawX = margin + (availW - drawW) / 2;
  const imgData = canvas.toDataURL("image/png");
  pdf.addImage(imgData, "PNG", drawX, y, drawW, drawH, undefined, "FAST");
  y += drawH + 18;

  // --- Legend & colors (new page if needed) ---
  const usedSymbols = opts.includeLegend ? collectUsedSymbols(opts.symbols) : [];
  const usedColors = opts.includeLegend ? collectUsedColors(opts.grid) : [];
  const needsLegend = usedSymbols.length > 0 || usedColors.length > 0;

  if (needsLegend) {
    if (y > pageH - margin - 80) {
      pdf.addPage();
      y = margin;
    }
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.text("Legend", margin, y);
    y += 16;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    if (usedColors.length > 0) {
      pdf.text("Colors", margin, y);
      y += 12;
      const sw = 14;
      const gap = 6;
      const colW = 120;
      const perRow = Math.max(1, Math.floor((pageW - margin * 2) / colW));
      let i = 0;
      for (const c of usedColors) {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const x = margin + col * colW;
        const yy = y + row * (sw + 4);
        if (yy + sw > pageH - margin) {
          pdf.addPage();
          y = margin;
          i = 0;
          continue;
        }
        const rgb = hexToRgb(c) ?? { r: 200, g: 200, b: 200 };
        pdf.setFillColor(rgb.r, rgb.g, rgb.b);
        pdf.setDrawColor(120);
        pdf.rect(x, yy, sw, sw, "FD");
        pdf.setTextColor(40);
        pdf.text(c.toUpperCase(), x + sw + gap, yy + sw - 3);
        i++;
      }
      y += Math.ceil(usedColors.length / perRow) * (sw + 4) + 10;
      pdf.setTextColor(0);
    }

    if (usedSymbols.length > 0) {
      if (y > pageH - margin - 40) {
        pdf.addPage();
        y = margin;
      }
      pdf.setFont("helvetica", "bold");
      pdf.text("Symbols", margin, y);
      y += 12;
      pdf.setFont("helvetica", "normal");
      const rowH = 18;
      const colW = 200;
      const perRow = Math.max(1, Math.floor((pageW - margin * 2) / colW));
      let i = 0;
      for (const s of usedSymbols) {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const x = margin + col * colW;
        const yy = y + row * rowH;
        if (yy + rowH > pageH - margin) {
          pdf.addPage();
          y = margin;
          i = 0;
          continue;
        }
        pdf.setDrawColor(180);
        pdf.rect(x, yy, 16, 14);
        pdf.text(s.glyph, x + 8, yy + 11, { align: "center" });
        pdf.text(`${s.label} — ${s.name}`, x + 22, yy + 11);
        i++;
      }
      y += Math.ceil(usedSymbols.length / perRow) * rowH + 8;
    }
  }

  pdf.save(`${safeFilename(opts.name)}.pdf`);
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
  return (name || "pattern").replace(/[^a-zA-Z0-9-_ ]/g, "").trim().replace(/\s+/g, "_") || "pattern";
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
