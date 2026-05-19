// Pure resampling helpers for the grading workspace.
//
// Region-aware nearest-neighbour resampling: every region (anchor, repeat,
// growth) keeps its original size (no stretching inside). Anchor regions
// honour their explicit alignment to pin to a side or center; repeat /
// growth regions (and anchors without a pinning side on a given axis) use
// "proportional" placement — added rows/columns are distributed across
// the surrounding gaps in proportion to the original gap sizes, so the
// region keeps the same relative position in the chart as it grows.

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

interface AnchorAxis {
  /** Source start index, inclusive. */
  srcStart: number;
  /** Length in cells. */
  length: number;
  /** Destination start index, inclusive. */
  dstStart: number;
}

/** Pick anchor alignment for one axis. Returns "proportional" when the
 * anchor has no explicit pinning on that axis. */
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

/**
 * Compute the per-axis index map from destination index → source index.
 * Regions keep their length; gaps between/around them are linearly resampled.
 * - "start"/"end"/"center" anchors are placed first (in source order).
 * - "proportional" regions fill the remaining intervals, distributing the
 *   leftover space across surrounding gaps in proportion to original gap
 *   sizes.
 * If regions overflow the destination, later regions are clipped/skipped.
 */
function buildAxisMap(
  srcLen: number,
  dstLen: number,
  regionsRaw: Array<{ srcStart: number; length: number; align: Align }>,
): number[] {
  const sorted = [...regionsRaw].sort((a, b) => a.srcStart - b.srcStart);
  // Indexes into `sorted`, kept in source order for later reinsertion.
  const placedByIndex = new Array<AnchorAxis | null>(sorted.length).fill(null);

  // 1) Place pinned anchors first, in source order.
  let lastPinnedDstEnd = 0;
  sorted.forEach((a, i) => {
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
    placedByIndex[i] = { srcStart: a.srcStart, length, dstStart };
    lastPinnedDstEnd = dstStart + length;
  });

  // 2) Place proportional regions into the intervals between pinned ones.
  //    Walk source-order index ranges of consecutive unpinned regions and
  //    distribute them within the dst interval defined by the surrounding
  //    pinned anchors (or boundaries).
  let i = 0;
  while (i < sorted.length) {
    if (placedByIndex[i] != null) {
      i++;
      continue;
    }
    let j = i;
    while (j < sorted.length && placedByIndex[j] == null) j++;
    // Interval [i, j) is consecutive proportional regions.
    const prevPlaced = (() => {
      for (let k = i - 1; k >= 0; k--) if (placedByIndex[k]) return placedByIndex[k]!;
      return null;
    })();
    const nextPlaced = (() => {
      for (let k = j; k < sorted.length; k++) if (placedByIndex[k]) return placedByIndex[k]!;
      return null;
    })();
    const srcLo = prevPlaced ? prevPlaced.srcStart + prevPlaced.length : 0;
    const srcHi = nextPlaced ? nextPlaced.srcStart : srcLen;
    const dstLo = prevPlaced ? prevPlaced.dstStart + prevPlaced.length : 0;
    const dstHi = nextPlaced ? nextPlaced.dstStart : dstLen;
    const srcInterval = Math.max(0, srcHi - srcLo);
    const dstInterval = Math.max(0, dstHi - dstLo);

    // Gaps in source: before each region, plus one trailing gap after the
    // last region in the interval. (n regions → n+1 gaps).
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

    // Scale each gap proportionally; fall back to even split if src gaps are
    // all zero (regions packed back-to-back in source).
    const gapsDst = gapsSrc.map((g, idx) => {
      if (totalGapSrc === 0) return Math.floor(availableForGaps / gapsSrc.length);
      return Math.floor((g * availableForGaps) / totalGapSrc);
    });
    // Distribute rounding remainder onto the largest source gap (or the last
    // gap if all source gaps are zero).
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

    // Now lay out the regions inside the interval.
    let dstCursor = dstLo + gapsDst[0];
    regions.forEach((r, idx) => {
      const length = Math.min(r.length, Math.max(0, dstHi - dstCursor));
      if (length <= 0) return;
      placedByIndex[i + idx] = { srcStart: r.srcStart, length, dstStart: dstCursor };
      dstCursor += length + gapsDst[idx + 1];
    });

    i = j;
  }

  // Build dst→src map. Iterate placed regions in dst order.
  const placed = placedByIndex.filter((p): p is AnchorAxis => p != null)
    .sort((a, b) => a.dstStart - b.dstStart);

  const map = new Array<number>(dstLen);
  let dstCursor = 0;
  let srcCursor = 0;
  const writeGap = (dstFrom: number, dstTo: number, srcFrom: number, srcTo: number) => {
    const dLen = dstTo - dstFrom;
    const sLen = Math.max(0, srcTo - srcFrom);
    for (let k = 0; k < dLen; k++) {
      const s = sLen === 0
        ? Math.min(srcLen - 1, Math.max(0, srcFrom - 1))
        : srcFrom + Math.min(sLen - 1, Math.floor((k * sLen) / dLen));
      map[dstFrom + k] = Math.max(0, Math.min(srcLen - 1, s));
    }
  };
  for (const a of placed) {
    writeGap(dstCursor, a.dstStart, srcCursor, a.srcStart);
    for (let k = 0; k < a.length; k++) {
      map[a.dstStart + k] = a.srcStart + k;
    }
    dstCursor = a.dstStart + a.length;
    srcCursor = a.srcStart + a.length;
  }
  writeGap(dstCursor, dstLen, srcCursor, srcLen);
  return map;
}

function plainNearest(srcLen: number, dstLen: number): number[] {
  const map = new Array<number>(dstLen);
  for (let i = 0; i < dstLen; i++) {
    map[i] = Math.min(srcLen - 1, Math.floor((i * srcLen) / dstLen));
  }
  return map;
}

function resampleLayerWithMaps(
  src: CellLayer,
  rowMap: number[],
  colMap: number[],
): CellLayer {
  return rowMap.map((sr) => {
    const row = src[sr] ?? [];
    return colMap.map((sc) => row[sc] ?? null);
  });
}

export interface ResampleInput<S> {
  state: S & { colors: CellLayer; symbols: CellLayer };
  srcRows: number;
  srcCols: number;
  dstRows: number;
  dstCols: number;
  /** Optional regions to preserve. All region types keep their pixel size. */
  anchors?: GradingRegion[];
}

/** Map a region to its per-axis alignment. Repeat/Growth always proportional. */
function regionAlign(r: GradingRegion, axis: "x" | "y"): Align {
  if (r.type === "anchor") {
    return axisAlignment(r.alignment ?? defaultAnchorAlignment(), axis);
  }
  return "proportional";
}

/**
 * Resample the cell layers (colors + symbols) of a GridState-shaped object.
 * Selection and guidelines are cleared — they don't have meaningful semantics
 * after a resize in this POC.
 */
export function resampleGrid<S extends { colors: CellLayer; symbols: CellLayer }>(
  input: ResampleInput<S>,
): S & { colors: CellLayer; symbols: CellLayer; selection: null; guidelines: [] } {
  const { state, srcRows, srcCols, dstRows, dstCols, anchors } = input;
  const regions = anchors ?? [];
  const colMap = regions.length === 0
    ? plainNearest(srcCols, dstCols)
    : buildAxisMap(
        srcCols,
        dstCols,
        regions.map((r) => ({
          srcStart: r.x,
          length: r.width,
          align: regionAlign(r, "x"),
        })),
      );
  const rowMap = regions.length === 0
    ? plainNearest(srcRows, dstRows)
    : buildAxisMap(
        srcRows,
        dstRows,
        regions.map((r) => ({
          srcStart: r.y,
          length: r.height,
          align: regionAlign(r, "y"),
        })),
      );
  return {
    ...state,
    colors: resampleLayerWithMaps(state.colors, rowMap, colMap),
    symbols: resampleLayerWithMaps(state.symbols, rowMap, colMap),
    selection: null,
    guidelines: [],
  };
}
