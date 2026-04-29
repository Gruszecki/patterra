// Client-side importer for Stitch Fiddle PDF chart exports.
//
// Stitch Fiddle exports a chart either as:
//   - a single chart page, or
//   - many tiled pages, each printing a sub-rectangle of the full grid with
//     the *absolute* row numbers down the side and *absolute* column numbers
//     across the top/bottom (e.g. cols 141..106 on page 1, 105..70 on page 2,
//     and rows 196..N on each).
//
// We render every page, run our chart-locator on each, read the absolute row
// and column ranges from the printed number ribbons, and stitch the sampled
// cells into one big grid. A unified palette is built from samples across all
// pages. Pages without a chart (e.g. legend-only) are skipped.

import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import pdfjsWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

// Configure the pdf.js worker. The ESM namespace itself is frozen, but
// GlobalWorkerOptions is a plain object whose properties we can assign.
try {
  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;
  }
} catch {
  /* if assignment fails, getDocument will throw a clear error */
}

export interface StitchFiddleImport {
  rows: number;
  cols: number;
  /** Row 0 = top of chart. null = empty (white/background). */
  grid: (string | null)[][];
  /** Hex colors derived from the chart (clustered across all pages). */
  palette: string[];
  /** Friendly names parallel to `palette` (auto-generated). */
  paletteNames: string[];
}

export interface ParseProgress {
  /** Pages read so far (1-based). */
  done: number;
  /** Total pages in the PDF. */
  total: number;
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

// --- Chart page parsing -----------------------------------------------------

interface ChartGeometry {
  /** Grid bounding box on the canvas (inclusive pixels). */
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** Number of rows visible on this page. */
  rows: number;
  /** Number of cols visible on this page. */
  cols: number;
  /** Absolute row range printed in the side ribbons (1-based, inclusive). */
  rowMin: number;
  rowMax: number;
  /** Absolute column range printed in the top/bottom ribbons (1-based, inclusive). */
  colMin: number;
  colMax: number;
  /** Are row numbers printed top-to-bottom ascending? Stitch Fiddle prints
   *  them descending (row N at top, row 1 at bottom), so this is normally false. */
  rowsAscending: boolean;
  /** Are column numbers printed left-to-right ascending? Stitch Fiddle's main
   *  charts print them descending; tile pages may print either way. */
  colsAscending: boolean;
}

// Find the chart bounding box and absolute row/column ranges using the
// printed row/column numbers. Stitch Fiddle prints row numbers down both
// sides and column numbers across top + bottom; on tiled exports each page
// shows only its own slice of the full numbering.
function findChartGeometry(page: RenderedPage): ChartGeometry | null {
  // Numeric text items only.
  const numbers = page.text.filter((t) => /^\d+$/.test(t.str));
  if (numbers.length < 8) return null;

  // Cluster by y to find horizontal "ribbons" (top + bottom column-number rows).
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

  // Read absolute number ranges from the ribbons.
  const colsBand = topBand; // either ribbon works; use top.
  const rowsBand = leftBand;
  const colNums = colsBand.items.map((t) => parseInt(t.str, 10));
  const rowNums = rowsBand.items.map((t) => parseInt(t.str, 10));
  if (colNums.length < 2 || rowNums.length < 2) return null;

  const colMin = Math.min(...colNums);
  const colMax = Math.max(...colNums);
  const rowMin = Math.min(...rowNums);
  const rowMax = Math.max(...rowNums);
  const cols = colMax - colMin + 1;
  const rows = rowMax - rowMin + 1;
  if (rows < 2 || cols < 2) return null;

  // Determine print direction by checking the leftmost vs rightmost item in
  // each ribbon.
  const colsAscending = (() => {
    const sorted = colsBand.items.slice().sort((a, b) => a.x - b.x);
    return parseInt(sorted[0].str, 10) < parseInt(sorted[sorted.length - 1].str, 10);
  })();
  const rowsAscending = (() => {
    const sorted = rowsBand.items.slice().sort((a, b) => a.y - b.y);
    return parseInt(sorted[0].str, 10) < parseInt(sorted[sorted.length - 1].str, 10);
  })();

  // Grid bounds: just inside the number ribbons.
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
    rowMin,
    rowMax,
    colMin,
    colMax,
    rowsAscending,
    colsAscending,
  };
}

// Sample each cell's average color and return a `rows × cols` grid of raw
// RGB samples (or null for empty cells), in the page's *visual* order
// (top-to-bottom, left-to-right in pixel space).
function sampleChartColors(
  page: RenderedPage,
  geom: ChartGeometry,
): ({ r: number; g: number; b: number } | null)[][] {
  const cellW = (geom.right - geom.left) / geom.cols;
  const cellH = (geom.bottom - geom.top) / geom.rows;
  const sampleHalf = Math.max(2, Math.min(cellW, cellH) * 0.25);

  const grid: ({ r: number; g: number; b: number } | null)[][] = [];
  for (let r = 0; r < geom.rows; r++) {
    const row: ({ r: number; g: number; b: number } | null)[] = [];
    for (let c = 0; c < geom.cols; c++) {
      const cx = geom.left + (c + 0.5) * cellW;
      const cy = geom.top + (r + 0.5) * cellH;
      row.push(sampleAverage(page.data, page.width, page.height, cx, cy, sampleHalf));
    }
    grid.push(row);
  }
  return grid;
}

// --- Public entry point -----------------------------------------------------

interface PageTile {
  geom: ChartGeometry;
  /** Raw color samples in visual (pixel) order, [pageRow][pageCol]. */
  samples: ({ r: number; g: number; b: number } | null)[][];
}

export async function parseStitchFiddlePdf(
  file: File | Blob,
  onProgress?: (p: ParseProgress) => void,
): Promise<StitchFiddleImport> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(buf),
    disableWorker: true,
  } as Parameters<typeof pdfjsLib.getDocument>[0]).promise;
  if (pdf.numPages < 1) throw new Error("PDF has no pages");

  // Render every page and try to find a chart on it. Skip pages without one
  // (e.g. legend-only first page).
  const tiles: PageTile[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress?.({ done: i, total: pdf.numPages });
    const rendered = await renderPage(pdf, i);
    const geom = findChartGeometry(rendered);
    if (!geom) continue;
    const samples = sampleChartColors(rendered, geom);
    tiles.push({ geom, samples });
  }

  if (tiles.length === 0) {
    throw new Error(
      "Couldn't find a Stitch Fiddle chart in this PDF. Make sure it was exported with row & column numbers.",
    );
  }

  // Total pattern size = max printed coordinates across all tiles.
  const totalRows = Math.max(...tiles.map((t) => t.geom.rowMax));
  const totalCols = Math.max(...tiles.map((t) => t.geom.colMax));

  // Build a unified palette by quantizing all non-empty samples and ranking
  // by frequency. This gives us a single palette to snap every page against.
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  for (const tile of tiles) {
    for (const row of tile.samples) {
      for (const s of row) {
        if (!s) continue;
        const key = `${Math.round(s.r / 16) * 16},${Math.round(s.g / 16) * 16},${Math.round(s.b / 16) * 16}`;
        const ex = buckets.get(key);
        if (ex) {
          ex.r += s.r; ex.g += s.g; ex.b += s.b; ex.n++;
        } else {
          buckets.set(key, { r: s.r, g: s.g, b: s.b, n: 1 });
        }
      }
    }
  }
  const palette = Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .slice(0, 24)
    .map((c) => rgbToHex(c.r / c.n, c.g / c.n, c.b / c.n));

  if (palette.length === 0) {
    throw new Error("Couldn't extract any colors from the chart.");
  }
  const paletteNames = palette.map((_, i) => `Color ${i + 1}`);
  const paletteLabs: [number, number, number][] = palette.map((hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return [0, 0, 0];
    const n = parseInt(m[1], 16);
    return srgbToLab((n >> 16) & 255, (n >> 8) & 255, n & 255);
  });

  // Allocate the full grid (row 0 = visual top of pattern). Stitch Fiddle
  // numbers rows from the bottom (absolute row N at top, row 1 at bottom)
  // and columns from the right (absolute col N at left, col 1 at right).
  // Convert with: visualRow = totalRows - absRow, visualCol = totalCols - absCol.
  const grid: (string | null)[][] = Array.from({ length: totalRows }, () =>
    Array<string | null>(totalCols).fill(null),
  );

  for (const tile of tiles) {
    const { geom, samples } = tile;
    for (let pr = 0; pr < geom.rows; pr++) {
      // Page row pr is at visual y = pr (top of the page = pr 0). The absolute
      // row number printed at that visual position depends on rowsAscending:
      //  - descending (default Stitch Fiddle): pr 0 → rowMax, pr last → rowMin
      //  - ascending: pr 0 → rowMin, pr last → rowMax
      const absRow = geom.rowsAscending ? geom.rowMin + pr : geom.rowMax - pr;
      const visualRow = totalRows - absRow; // 0-based, top of full pattern = 0
      if (visualRow < 0 || visualRow >= totalRows) continue;
      for (let pc = 0; pc < geom.cols; pc++) {
        const absCol = geom.colsAscending ? geom.colMin + pc : geom.colMax - pc;
        const visualCol = totalCols - absCol;
        if (visualCol < 0 || visualCol >= totalCols) continue;
        const s = samples[pr][pc];
        if (!s) continue;
        grid[visualRow][visualCol] = snapToPalette(s, paletteLabs, palette);
      }
    }
  }

  return {
    rows: totalRows,
    cols: totalCols,
    grid,
    palette,
    paletteNames,
  };
}
