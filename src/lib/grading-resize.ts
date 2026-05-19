// Pure layout helpers for the grading workspace.
//
// Region-aware layout: no cells are ever resampled / stretched. The
// destination grid starts fully blank; each region is blitted from its
// source rectangle into a placed destination rectangle. Areas outside
// every region remain blank (null).
//
// Region placement per axis:
//   - Anchor regions with explicit alignment pin to a side / center.
//   - All other regions (repeat / growth / unaligned anchors) are placed
//     proportionally — added rows/columns are distributed across the
//     surrounding gaps in proportion to the original gap sizes, so each
//     region keeps roughly the same relative position as the chart grows.

import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { defaultAnchorAlignment, type AnchorAlignment, type GradingRegion } from "@/lib/grading";

type CellLayer = (string | null)[][];

export function targetCounts(
  widthCm: number,
  heightCm: number,
  cfg: Pick<CanvasConfig, "stitchGauge" | "rowGauge">,
): { cols: number; rows: number } {
  const cols = Math.max(1, Math.round((widthCm / 10) * cfg.stitchGauge));
  const rows = Math.max(1, Math.round((heightCm / 10) * cfg.rowGauge));
  return { cols, rows };
}

type Align = "start" | "end" | "center" | "proportional";

interface Placed {
  /** Original index in the input region list (so callers can pair axes). */
  index: number;
  srcStart: number;
  length: number;
  dstStart: number;
}

function axisAlignment(align: AnchorAlignment, axis: "x" | "y"): Align {
  if (align.both === "center") return "center";
  if (axis === "x") {
    if (align.horizontal === "left") return "start";
    if (align.horizontal === "right") return "end";
    if (align.horizontal === "center-h") return "center";
    return "proportional";
  }
  if (align.vertical === "top") return "start";
  if (align.vertical === "bottom") return "end";
  if (align.vertical === "center-v") return "center";
  return "proportional";
}

interface AxisRegion {
  index: number;
  srcStart: number;
  length: number;
  align: Align;
}

/**
 * Place regions along one axis. Returns one Placed per input region (in input
 * order), or null when the region overflows the destination and gets clipped.
 */
function placeAxis(
  srcLen: number,
  dstLen: number,
  regionsRaw: AxisRegion[],
): Array<Placed | null> {
  const sorted = [...regionsRaw].sort((a, b) => a.srcStart - b.srcStart);
  const out = new Array<Placed | null>(regionsRaw.length).fill(null);

  // 1) Place pinned regions in source order.
  let lastPinnedDstEnd = 0;
  sorted.forEach((a) => {
    if (a.align === "proportional") return;
    const length = Math.min(a.length, dstLen);
    let dstStart: number;
    if (a.align === "start") {
      dstStart = a.srcStart;
    } else if (a.align === "end") {
      const fromEnd = srcLen - (a.srcStart + a.length);
      dstStart = dstLen - fromEnd - length;
    } else {
      dstStart = Math.floor((dstLen - length) / 2);
    }
    dstStart = Math.max(lastPinnedDstEnd, Math.min(dstStart, dstLen - length));
    if (dstStart < 0 || dstStart + length > dstLen) return;
    out[a.index] = { index: a.index, srcStart: a.srcStart, length, dstStart };
    lastPinnedDstEnd = dstStart + length;
  });

  // 2) Place proportional regions within each interval between pinned ones.
  let i = 0;
  while (i < sorted.length) {
    if (out[sorted[i].index] != null) {
      i++;
      continue;
    }
    let j = i;
    while (j < sorted.length && out[sorted[j].index] == null) j++;

    const prevPlaced = (() => {
      for (let k = i - 1; k >= 0; k--) {
        const p = out[sorted[k].index];
        if (p) return p;
      }
      return null;
    })();
    const nextPlaced = (() => {
      for (let k = j; k < sorted.length; k++) {
        const p = out[sorted[k].index];
        if (p) return p;
      }
      return null;
    })();
    const srcLo = prevPlaced ? prevPlaced.srcStart + prevPlaced.length : 0;
    const srcHi = nextPlaced ? nextPlaced.srcStart : srcLen;
    const dstLo = prevPlaced ? prevPlaced.dstStart + prevPlaced.length : 0;
    const dstHi = nextPlaced ? nextPlaced.dstStart : dstLen;
    const dstInterval = Math.max(0, dstHi - dstLo);

    const regions = sorted.slice(i, j);
    const gapsSrc: number[] = [];
    let cursor = srcLo;
    for (const r of regions) {
      gapsSrc.push(Math.max(0, r.srcStart - cursor));
      cursor = r.srcStart + r.length;
    }
    gapsSrc.push(Math.max(0, srcHi - cursor));

    const totalRegionLen = regions.reduce((s, r) => s + r.length, 0);
    const availableForGaps = Math.max(0, dstInterval - totalRegionLen);
    const totalGapSrc = gapsSrc.reduce((s, g) => s + g, 0);

    const gapsDst = gapsSrc.map((g) => {
      if (totalGapSrc === 0) return Math.floor(availableForGaps / gapsSrc.length);
      return Math.floor((g * availableForGaps) / totalGapSrc);
    });
    let assigned = gapsDst.reduce((s, g) => s + g, 0);
    let remainder = availableForGaps - assigned;
    while (remainder > 0) {
      let bestIdx = 0;
      let bestVal = -1;
      for (let k = 0; k < gapsSrc.length; k++) {
        const v = totalGapSrc === 0 ? k : gapsSrc[k];
        if (v > bestVal) {
          bestVal = v;
          bestIdx = k;
        }
      }
      gapsDst[bestIdx]++;
      remainder--;
    }

    let dstCursor = dstLo + gapsDst[0];
    regions.forEach((r, idx) => {
      const length = Math.min(r.length, Math.max(0, dstHi - dstCursor));
      if (length <= 0) return;
      out[r.index] = { index: r.index, srcStart: r.srcStart, length, dstStart: dstCursor };
      dstCursor += length + gapsDst[idx + 1];
    });

    i = j;
  }

  return out;
}

function blankLayer(rows: number, cols: number): CellLayer {
  const out: CellLayer = new Array(rows);
  for (let r = 0; r < rows; r++) {
    out[r] = new Array(cols).fill(null);
  }
  return out;
}

export interface ResampleInput<S> {
  state: S & { colors: CellLayer; symbols: CellLayer };
  srcRows: number;
  srcCols: number;
  dstRows: number;
  dstCols: number;
  /** Regions to preserve. All region types keep their pixel size and content. */
  anchors?: GradingRegion[];
}

function regionAxisAlign(r: GradingRegion, axis: "x" | "y"): Align {
  if (r.type === "anchor") {
    return axisAlignment(r.alignment ?? defaultAnchorAlignment(), axis);
  }
  return "proportional";
}

/**
 * Build the destination grid. Cells inside placed regions are copied 1:1 from
 * the source; everything else is blank (null). Selection / guidelines are
 * cleared because they're meaningless after a resize.
 */
export function resampleGrid<S extends { colors: CellLayer; symbols: CellLayer }>(
  input: ResampleInput<S>,
): S & { colors: CellLayer; symbols: CellLayer; selection: null; guidelines: [] } {
  const { state, srcRows, srcCols, dstRows, dstCols, anchors } = input;
  const regions = anchors ?? [];

  const colors = blankLayer(dstRows, dstCols);
  const symbols = blankLayer(dstRows, dstCols);

  if (regions.length === 0) {
    // No regions: don't resample. Preserve the source at the top-left,
    // padding with blanks when growing and clipping when shrinking.
    const copyRows = Math.min(srcRows, dstRows);
    const copyCols = Math.min(srcCols, dstCols);
    for (let r = 0; r < copyRows; r++) {
      const srcColorRow = state.colors[r] ?? [];
      const srcSymRow = state.symbols[r] ?? [];
      for (let c = 0; c < copyCols; c++) {
        colors[r][c] = srcColorRow[c] ?? null;
        symbols[r][c] = srcSymRow[c] ?? null;
      }
    }
    return { ...state, colors, symbols, selection: null, guidelines: [] };
  }

  const colPlaced = placeAxis(
    srcCols,
    dstCols,
    regions.map((r, i) => ({
      index: i,
      srcStart: r.x,
      length: r.width,
      align: regionAxisAlign(r, "x"),
    })),
  );
  const rowPlaced = placeAxis(
    srcRows,
    dstRows,
    regions.map((r, i) => ({
      index: i,
      srcStart: r.y,
      length: r.height,
      align: regionAxisAlign(r, "y"),
    })),
  );

  regions.forEach((_rg, i) => {
    const cp = colPlaced[i];
    const rp = rowPlaced[i];
    if (!cp || !rp) return;
    for (let dr = 0; dr < rp.length; dr++) {
      const sr = rp.srcStart + dr;
      const dstR = rp.dstStart + dr;
      const colorRow = state.colors[sr] ?? [];
      const symRow = state.symbols[sr] ?? [];
      for (let dc = 0; dc < cp.length; dc++) {
        const sc = cp.srcStart + dc;
        const dstC = cp.dstStart + dc;
        colors[dstR][dstC] = colorRow[sc] ?? null;
        symbols[dstR][dstC] = symRow[sc] ?? null;
      }
    }
  });

  return { ...state, colors, symbols, selection: null, guidelines: [] };
}
