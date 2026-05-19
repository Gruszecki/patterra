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
interface Cluster {
  regions: AxisRegion[];
  srcStart: number;
  srcEnd: number;
  align: Align;
  dstStart?: number;
  dstLen?: number;
}

function clusterAlign(regions: AxisRegion[]): Align {
  // If any pinned region is in the cluster, that pinning wins.
  // Priority: start > end > center > proportional. If conflicting pins
  // exist within the same cluster (shouldn't happen for sensible regions),
  // the first one in source order wins.
  for (const r of regions) {
    if (r.align !== "proportional") return r.align;
  }
  return "proportional";
}

/**
 * Place regions along one axis. Regions that overlap on the axis are
 * grouped into a cluster and move together (so two regions stacked on the
 * opposite axis keep their shared start/end on this axis after a resize).
 * Returns one Placed per input region, or null when clipped out entirely.
 */
function placeAxis(
  srcLen: number,
  dstLen: number,
  regionsRaw: AxisRegion[],
): Array<Placed | null> {
  const sorted = [...regionsRaw].sort((a, b) => a.srcStart - b.srcStart);
  const out = new Array<Placed | null>(regionsRaw.length).fill(null);

  // Build clusters of regions whose source extents overlap on this axis.
  const clusters: Cluster[] = [];
  for (const r of sorted) {
    const srcEnd = r.srcStart + r.length;
    const last = clusters[clusters.length - 1];
    if (last && r.srcStart < last.srcEnd) {
      last.regions.push(r);
      last.srcEnd = Math.max(last.srcEnd, srcEnd);
    } else {
      clusters.push({ regions: [r], srcStart: r.srcStart, srcEnd, align: "proportional" });
    }
  }
  clusters.forEach((c) => {
    c.align = clusterAlign(c.regions);
  });

  // 1) Place pinned clusters in source order.
  let lastPinnedDstEnd = 0;
  clusters.forEach((c) => {
    if (c.align === "proportional") return;
    const length = Math.min(c.srcEnd - c.srcStart, dstLen);
    let dstStart: number;
    if (c.align === "start") {
      dstStart = c.srcStart;
    } else if (c.align === "end") {
      const fromEnd = srcLen - c.srcEnd;
      dstStart = dstLen - fromEnd - length;
    } else {
      dstStart = Math.floor((dstLen - length) / 2);
    }
    dstStart = Math.max(lastPinnedDstEnd, Math.min(dstStart, dstLen - length));
    if (dstStart < 0 || dstStart + length > dstLen) return;
    c.dstStart = dstStart;
    c.dstLen = length;
    lastPinnedDstEnd = dstStart + length;
  });

  // 2) Place proportional clusters between pinned ones using gap ratios.
  let i = 0;
  while (i < clusters.length) {
    if (clusters[i].dstStart != null) {
      i++;
      continue;
    }
    let j = i;
    while (j < clusters.length && clusters[j].dstStart == null) j++;

    const prev = (() => {
      for (let k = i - 1; k >= 0; k--) if (clusters[k].dstStart != null) return clusters[k];
      return null;
    })();
    const next = (() => {
      for (let k = j; k < clusters.length; k++) if (clusters[k].dstStart != null) return clusters[k];
      return null;
    })();
    const srcLo = prev ? prev.srcEnd : 0;
    const srcHi = next ? next.srcStart : srcLen;
    const dstLo = prev ? prev.dstStart! + prev.dstLen! : 0;
    const dstHi = next ? next.dstStart! : dstLen;
    const dstInterval = Math.max(0, dstHi - dstLo);

    const group = clusters.slice(i, j);
    const gapsSrc: number[] = [];
    let cursor = srcLo;
    for (const c of group) {
      gapsSrc.push(Math.max(0, c.srcStart - cursor));
      cursor = c.srcEnd;
    }
    gapsSrc.push(Math.max(0, srcHi - cursor));

    const totalClusterLen = group.reduce((s, c) => s + (c.srcEnd - c.srcStart), 0);
    const availableForGaps = Math.max(0, dstInterval - totalClusterLen);
    const totalGapSrc = gapsSrc.reduce((s, g) => s + g, 0);

    const gapsDst = gapsSrc.map((g) => {
      if (totalGapSrc === 0) return Math.floor(availableForGaps / gapsSrc.length);
      return Math.floor((g * availableForGaps) / totalGapSrc);
    });
    let remainder = availableForGaps - gapsDst.reduce((s, g) => s + g, 0);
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
    group.forEach((c, idx) => {
      const cLen = c.srcEnd - c.srcStart;
      const length = Math.min(cLen, Math.max(0, dstHi - dstCursor));
      if (length <= 0) return;
      c.dstStart = dstCursor;
      c.dstLen = length;
      dstCursor += length + gapsDst[idx + 1];
    });

    i = j;
  }

  // 3) Expand each cluster's placement back to its individual regions.
  clusters.forEach((c) => {
    if (c.dstStart == null || c.dstLen == null) return;
    const srcSpan = c.srcEnd - c.srcStart;
    for (const r of c.regions) {
      const offset = r.srcStart - c.srcStart;
      let dstStart = c.dstStart + offset;
      // Clip to cluster's destination extent (matters when cluster got clipped).
      const clusterDstEnd = c.dstStart + c.dstLen;
      const maxLen = clusterDstEnd - dstStart;
      const length = Math.min(r.length, Math.max(0, maxLen));
      if (length <= 0 || dstStart < 0 || dstStart >= dstLen) continue;
      out[r.index] = { index: r.index, srcStart: r.srcStart, length, dstStart };
    }
    void srcSpan;
  });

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
      if (dstR < 0 || dstR >= dstRows) continue;
      const colorRow = state.colors[sr] ?? [];
      const symRow = state.symbols[sr] ?? [];
      for (let dc = 0; dc < cp.length; dc++) {
        const sc = cp.srcStart + dc;
        const dstC = cp.dstStart + dc;
        if (dstC < 0 || dstC >= dstCols) continue;
        colors[dstR][dstC] = colorRow[sc] ?? null;
        symbols[dstR][dstC] = symRow[sc] ?? null;
      }
    }
  });

  return { ...state, colors, symbols, selection: null, guidelines: [] };
}
