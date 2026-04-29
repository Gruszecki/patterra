// Client-side importer for Stitch Fiddle PDF chart exports.
//
// The export typically has two pages:
//   1. Color legend  — colored swatches + text labels (one per row)
//   2. Chart         — colored grid with numeric row/column labels on all 4 sides
//
// We render each page to a canvas with pdf.js, use the PDF's text layer to
// locate the row/column number ribbons (no OCR needed), then sample each
// cell's center pixel and snap it to the closest legend color.

import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

// Run pdf.js entirely on the main thread — avoids needing to ship a separate
// worker file. PDF chart exports are tiny (1–2 pages), so this is fine.
// The pdfjs ESM namespace is frozen, so we can't set `disableWorker` on it
// directly; instead we pass the option per-call via getDocument({ disableWorker: true }).
try {
  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "";
  }
} catch {
  /* frozen in some bundles — we still pass disableWorker per call below */
}

export interface StitchFiddleImport {
  rows: number;
  cols: number;
  /** Row 0 = top of chart. null = empty (white/background). */
  grid: (string | null)[][];
  /** Hex colors derived from the legend (ordered as printed). */
  palette: string[];
  /** Optional friendly names from the legend, parallel to `palette`. */
  paletteNames: string[];
}

const RENDER_SCALE = 2; // upscale for crisper sampling

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

function isNearWhite(r: number, g: number, b: number) {
  return r > 240 && g > 240 && b > 240;
}

// Sample an N×N window's average color around (cx, cy). Returns null if the
// window is dominantly white/empty (i.e. the cell holds no color).
function sampleAverage(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  cx: number,
  cy: number,
  half = 3,
): { r: number; g: number; b: number } | null {
  let r = 0, g = 0, b = 0, n = 0, white = 0;
  const x0 = Math.max(0, Math.floor(cx - half));
  const y0 = Math.max(0, Math.floor(cy - half));
  const x1 = Math.min(width - 1, Math.floor(cx + half));
  const y1 = Math.min(height - 1, Math.floor(cy + half));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = (y * width + x) * 4;
      const pr = data[i], pg = data[i + 1], pb = data[i + 2], pa = data[i + 3];
      if (pa < 64) continue;
      if (isNearWhite(pr, pg, pb)) white++;
      r += pr; g += pg; b += pb; n++;
    }
  }
  if (n === 0) return null;
  // If most samples are white, treat the cell as empty.
  if (white / n > 0.7) return null;
  return { r: r / n, g: g / n, b: b / n };
}

// Convert sRGB to Lab for perceptual color distance.
function srgbToLab(r: number, g: number, b: number): [number, number, number] {
  const lin = (v: number) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  const R = lin(r), G = lin(g), B = lin(b);
  // sRGB D65 → XYZ
  const X = R * 0.4124564 + G * 0.3575761 + B * 0.1804375;
  const Y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
  const Z = R * 0.0193339 + G * 0.119192 + B * 0.9503041;
  // XYZ → Lab (D65 reference white)
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(X / 0.95047), fy = f(Y / 1.0), fz = f(Z / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function labDistance(a: [number, number, number], b: [number, number, number]): number {
  const dl = a[0] - b[0], da = a[1] - b[1], db = a[2] - b[2];
  return dl * dl + da * da + db * db;
}

function snapToPalette(
  rgb: { r: number; g: number; b: number },
  paletteLabs: [number, number, number][],
  palette: string[],
): string {
  const lab = srgbToLab(rgb.r, rgb.g, rgb.b);
  let best = 0, bestDist = Infinity;
  for (let i = 0; i < paletteLabs.length; i++) {
    const d = labDistance(lab, paletteLabs[i]);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return palette[best];
}

interface RenderedPage {
  canvas: HTMLCanvasElement;
  data: Uint8ClampedArray;
  width: number;
  height: number;
  /** Items from the text layer, with positions converted to canvas pixels. */
  text: TextItem[];
}

interface TextItem {
  str: string;
  x: number; // left, in canvas px
  y: number; // top, in canvas px
  w: number;
  h: number;
}

async function renderPage(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
): Promise<RenderedPage> {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale: RENDER_SCALE });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Could not get 2D canvas context");
  // White background so transparent areas read as "empty".
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const textContent = await page.getTextContent();
  const text: TextItem[] = [];
  for (const item of textContent.items) {
    // Filter to TextItem (skip TextMarkedContent).
    if (!("str" in item)) continue;
    const str = item.str?.trim();
    if (!str) continue;
    // transform = [a, b, c, d, e, f] in PDF user space. Convert to viewport.
    const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
    const x = tx[4];
    const y = tx[5] - item.height * RENDER_SCALE; // y in PDF is bottom-up
    text.push({
      str,
      x,
      y,
      w: item.width * RENDER_SCALE,
      h: item.height * RENDER_SCALE,
    });
  }

  return { canvas, data: img.data, width: canvas.width, height: canvas.height, text };
}

// --- Legend page parsing ----------------------------------------------------

interface LegendEntry {
  hex: string;
  name: string;
}

// Parse the legend page: cluster text items into rows; for each row find the
// swatch (a non-white rectangle to the left of the text) and sample its color.
function parseLegend(page: RenderedPage): LegendEntry[] {
  const items = page.text.slice().sort((a, b) => a.y - b.y);
  if (items.length === 0) return [];

  // Group items into rows by y-coordinate.
  type Row = { y: number; items: TextItem[] };
  const rows: Row[] = [];
  for (const it of items) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(it.y - last.y) < it.h * 0.8) {
      last.items.push(it);
      last.y = (last.y + it.y) / 2;
    } else {
      rows.push({ y: it.y, items: [it] });
    }
  }

  const entries: LegendEntry[] = [];
  for (const row of rows) {
    // Skip footer/page-number style rows (very short single-token, near bottom edge).
    const text = row.items
      .map((i) => i.str)
      .join(" ")
      .trim();
    if (!text || /^page\s*\d+$/i.test(text) || /designed with/i.test(text)) continue;

    // Find the leftmost text item — swatch sits just to its left, on the same row.
    const leftmost = row.items.reduce((a, b) => (a.x < b.x ? a : b));
    const sampleY = Math.round(row.y + leftmost.h * 0.4);

    // Walk left from the text, find the first run of non-white pixels.
    let foundColor: { r: number; g: number; b: number } | null = null;
    for (let x = Math.floor(leftmost.x) - 4; x > 0; x--) {
      const i = (sampleY * page.width + x) * 4;
      const r = page.data[i], g = page.data[i + 1], b = page.data[i + 2];
      if (!isNearWhite(r, g, b)) {
        // Step a few px further into the swatch and average.
        foundColor = sampleAverage(page.data, page.width, page.height, x - 6, sampleY, 4);
        break;
      }
    }
    if (!foundColor) continue;

    const name = row.items
      .slice()
      .sort((a, b) => a.x - b.x)
      .map((i) => i.str)
      .join(" ")
      .trim();
    entries.push({ hex: rgbToHex(foundColor.r, foundColor.g, foundColor.b), name });
  }

  return entries;
}

// --- Chart page parsing -----------------------------------------------------

interface ChartGeometry {
  /** Grid bounding box on the canvas (inclusive pixels). */
  left: number;
  top: number;
  right: number;
  bottom: number;
  rows: number;
  cols: number;
}

// Find the chart bounding box and dimensions using the printed row/column
// numbers. Stitch Fiddle prints 1..N on all four sides — top/bottom rows are
// column numbers, left/right columns are row numbers.
function findChartGeometry(page: RenderedPage): ChartGeometry | null {
  // Numeric text items only.
  const numbers = page.text.filter((t) => /^\d+$/.test(t.str));
  if (numbers.length < 8) return null;

  // The column numbers run along the top and bottom — they share x-positions
  // across two y-bands. The row numbers run along the left and right — they
  // share y-positions across two x-bands.
  // Cluster by y to find the two horizontal "ribbons" (top + bottom number rows).
  const byY = numbers.slice().sort((a, b) => a.y - b.y);
  type Band = { center: number; items: TextItem[] };
  const yBands: Band[] = [];
  for (const t of byY) {
    const tol = t.h * 0.6;
    const last = yBands[yBands.length - 1];
    if (last && Math.abs(t.y - last.center) < tol) {
      last.items.push(t);
      last.center = (last.center * (last.items.length - 1) + t.y) / last.items.length;
    } else {
      yBands.push({ center: t.y, items: [t] });
    }
  }
  // Take the two most populous bands as top/bottom column-number ribbons.
  const horizBands = yBands.slice().sort((a, b) => b.items.length - a.items.length).slice(0, 2);
  if (horizBands.length < 2) return null;
  horizBands.sort((a, b) => a.center - b.center);
  const topBand = horizBands[0];
  const bottomBand = horizBands[1];

  // Cluster by x for vertical ribbons (left + right row-number columns).
  const byX = numbers.slice().sort((a, b) => a.x - b.x);
  const xBands: Band[] = [];
  for (const t of byX) {
    const tol = t.w * 0.8 + 4;
    const last = xBands[xBands.length - 1];
    if (last && Math.abs(t.x - last.center) < tol) {
      last.items.push(t);
      last.center = (last.center * (last.items.length - 1) + t.x) / last.items.length;
    } else {
      xBands.push({ center: t.x, items: [t] });
    }
  }
  const vertBands = xBands.slice().sort((a, b) => b.items.length - a.items.length).slice(0, 2);
  if (vertBands.length < 2) return null;
  vertBands.sort((a, b) => a.center - b.center);
  const leftBand = vertBands[0];
  const rightBand = vertBands[1];

  // Grid size = max number found in any of the ribbons.
  const maxIn = (b: Band) => Math.max(...b.items.map((t) => parseInt(t.str, 10)));
  const cols = Math.max(maxIn(topBand), maxIn(bottomBand));
  const rows = Math.max(maxIn(leftBand), maxIn(rightBand));
  if (rows < 2 || cols < 2) return null;

  // Grid bounds: just inside the number ribbons.
  // Top of grid = bottom of top number band. Bottom of grid = top of bottom number band.
  const topOfGrid = Math.max(...topBand.items.map((t) => t.y + t.h)) + 2;
  const bottomOfGrid = Math.min(...bottomBand.items.map((t) => t.y)) - 2;
  const leftOfGrid = Math.max(...leftBand.items.map((t) => t.x + t.w)) + 2;
  const rightOfGrid = Math.min(...rightBand.items.map((t) => t.x)) - 2;

  if (rightOfGrid - leftOfGrid < cols * 4 || bottomOfGrid - topOfGrid < rows * 4) {
    return null;
  }

  return {
    left: leftOfGrid,
    top: topOfGrid,
    right: rightOfGrid,
    bottom: bottomOfGrid,
    rows,
    cols,
  };
}

// Sample each cell's center color, snap to palette. Stitch Fiddle numbers
// rows from the bottom (row 1 at bottom, row N at top); we return a grid where
// grid[0] is the visual top row.
function sampleChart(
  page: RenderedPage,
  geom: ChartGeometry,
  palette: string[],
): (string | null)[][] {
  const cellW = (geom.right - geom.left) / geom.cols;
  const cellH = (geom.bottom - geom.top) / geom.rows;
  const sampleHalf = Math.max(2, Math.min(cellW, cellH) * 0.25);

  const paletteLabs = palette.map((hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return [0, 0, 0] as [number, number, number];
    const n = parseInt(m[1], 16);
    return srgbToLab((n >> 16) & 255, (n >> 8) & 255, n & 255);
  });

  const grid: (string | null)[][] = [];
  for (let r = 0; r < geom.rows; r++) {
    const row: (string | null)[] = [];
    for (let c = 0; c < geom.cols; c++) {
      const cx = geom.left + (c + 0.5) * cellW;
      const cy = geom.top + (r + 0.5) * cellH;
      const sample = sampleAverage(page.data, page.width, page.height, cx, cy, sampleHalf);
      if (!sample) {
        row.push(null);
      } else {
        row.push(snapToPalette(sample, paletteLabs, palette));
      }
    }
    grid.push(row);
  }
  return grid;
}

// --- Public entry point -----------------------------------------------------

export async function parseStitchFiddlePdf(file: File | Blob): Promise<StitchFiddleImport> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(buf),
    disableWorker: true,
  } as Parameters<typeof pdfjsLib.getDocument>[0]).promise;
  if (pdf.numPages < 1) throw new Error("PDF has no pages");

  // The chart is on the last page; the legend (if present) is page 1.
  const chartPageNum = pdf.numPages;
  const chartPage = await renderPage(pdf, chartPageNum);

  const geometry = findChartGeometry(chartPage);
  if (!geometry) {
    throw new Error(
      "Couldn't find a Stitch Fiddle chart in this PDF. Make sure it was exported with row & column numbers.",
    );
  }

  // Build palette from legend page if available, else cluster colors from chart.
  let palette: string[] = [];
  let paletteNames: string[] = [];
  if (pdf.numPages >= 2) {
    try {
      const legendPage = await renderPage(pdf, 1);
      const legend = parseLegend(legendPage);
      const seen = new Set<string>();
      for (const e of legend) {
        const hex = e.hex.toLowerCase();
        if (seen.has(hex)) continue;
        seen.add(hex);
        palette.push(hex);
        paletteNames.push(e.name);
      }
    } catch {
      // If legend parsing fails, we'll fall back to chart-derived palette.
    }
  }

  if (palette.length === 0) {
    // Fallback: cluster unique colors from the chart itself.
    const sampled = new Map<string, { r: number; g: number; b: number; n: number }>();
    const stepX = (geometry.right - geometry.left) / geometry.cols;
    const stepY = (geometry.bottom - geometry.top) / geometry.rows;
    for (let r = 0; r < geometry.rows; r++) {
      for (let c = 0; c < geometry.cols; c++) {
        const cx = geometry.left + (c + 0.5) * stepX;
        const cy = geometry.top + (r + 0.5) * stepY;
        const s = sampleAverage(chartPage.data, chartPage.width, chartPage.height, cx, cy, 3);
        if (!s) continue;
        // Quantize to 32-step buckets to merge near-identical colors.
        const key = `${Math.round(s.r / 16) * 16},${Math.round(s.g / 16) * 16},${Math.round(s.b / 16) * 16}`;
        const ex = sampled.get(key);
        if (ex) {
          ex.r += s.r; ex.g += s.g; ex.b += s.b; ex.n++;
        } else {
          sampled.set(key, { r: s.r, g: s.g, b: s.b, n: 1 });
        }
      }
    }
    const ranked = Array.from(sampled.values())
      .sort((a, b) => b.n - a.n)
      .slice(0, 24)
      .map((c) => rgbToHex(c.r / c.n, c.g / c.n, c.b / c.n));
    palette = ranked;
    paletteNames = ranked.map((_, i) => `Color ${i + 1}`);
  }

  if (palette.length === 0) {
    throw new Error("Couldn't extract any colors from the chart.");
  }

  // Stitch Fiddle prints row 1 at the bottom — the visual top row corresponds
  // to row N. Our internal grid uses row 0 = visual top, so sampleChart already
  // matches that orientation (we sample top-to-bottom in pixel space).
  const grid = sampleChart(chartPage, geometry, palette);

  return {
    rows: geometry.rows,
    cols: geometry.cols,
    grid,
    palette,
    paletteNames,
  };
}
