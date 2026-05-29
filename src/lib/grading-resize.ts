// Pure layout helpers for the grading workspace.
//
// Region-aware layout: no cells are ever resampled / stretched. The
// destination grid starts fully blank; each region is blitted from its
// source rectangle into a placed destination rectangle. Areas outside
// every region remain blank (null).
//
// Region placement per axis:
//   - Anchor regions with explicit alignment pin to a side / center.
//   - Repeat regions with an active direction on the axis absorb the
//     extra space (dstLen - srcLen) FIRST — tiling the source content
//     into the expanded extent. This has higher priority than gaps,
//     i.e. blank surrounding cells don't grow until repeats are full.
//   - All other regions (growth, unaligned anchors, repeats with no
//     direction on this axis) are placed proportionally — added
//     rows/columns are distributed across the surrounding gaps in
//     proportion to the original gap sizes.

import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import {
  defaultAnchorAlignment,
  defaultRepeatConfig,
  type AnchorAlignment,
  type GradingRegion,
} from "@/lib/grading";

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
  index: number;
  srcStart: number;
  /** Source length (used for tile-blit modulo). */
  srcLength: number;
  /** Destination length (== srcLength unless this region tiles on this axis). */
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
  srcLength: number;
  /** Destination length on this axis. >= srcLength for repeats expanding here. */
  dstLength: number;
  align: Align;
  /** "whole" mode for repeats: extra length must be a multiple of srcLength. */
  repeatOnAxis: boolean;
  repeatWhole: boolean;
}

interface Cluster {
  regions: AxisRegion[];
  srcStart: number;
  srcEnd: number;
  align: Align;
  hasRepeat: boolean;
  dstStart?: number;
  dstLen?: number;
}

function clusterAlign(regions: AxisRegion[]): Align {
  for (const r of regions) {
    if (r.align !== "proportional") return r.align;
  }
  return "proportional";
}

function clusterDstLen(c: Cluster): number {
  const srcSpan = c.srcEnd - c.srcStart;
  const extra = c.regions.reduce((s, r) => s + (r.dstLength - r.srcLength), 0);
  return srcSpan + extra;
}

/**
 * Place regions along one axis. Regions whose source extents overlap are
 * normally grouped into a cluster so they move together. Repeat regions
 * always form singleton clusters so their expansion math stays simple.
 */
function placeAxis(
  srcLen: number,
  dstLen: number,
  regionsRaw: AxisRegion[],
): Array<Placed | null> {
  // Distribute the available "extra" length to repeat regions on this axis
  // BEFORE clustering — this is what gives repeats higher priority than gaps.
  const baseExtra = Math.max(0, dstLen - srcLen);
  const repeats = regionsRaw.filter((r) => r.repeatOnAxis);
  const totalRepeatSrc = repeats.reduce((s, r) => s + r.srcLength, 0);
  if (repeats.length > 0 && baseExtra > 0 && totalRepeatSrc > 0) {
    let remaining = baseExtra;
    repeats.forEach((r, i) => {
      const isLast = i === repeats.length - 1;
      let share = isLast
        ? remaining
        : Math.floor((baseExtra * r.srcLength) / totalRepeatSrc);
      share = Math.max(0, Math.min(share, remaining));
      if (r.repeatWhole && r.srcLength > 0) {
        // "whole" mode: only add full repetitions of the source content.
        // Applies to the last repeat too — never grant a partial tile.
        share = Math.floor(share / r.srcLength) * r.srcLength;
      }
      r.dstLength = r.srcLength + share;
      remaining -= share;
    });
  }

  const sorted = [...regionsRaw].sort((a, b) => a.srcStart - b.srcStart);
  const out = new Array<Placed | null>(regionsRaw.length).fill(null);

  const clusters: Cluster[] = [];
  for (const r of sorted) {
    const srcEnd = r.srcStart + r.srcLength;
    const last = clusters[clusters.length - 1];
    // Repeat regions form singleton clusters — never merge with neighbours.
    const canMerge =
      last && r.srcStart < last.srcEnd && !r.repeatOnAxis && !last.hasRepeat;
    if (canMerge) {
      last.regions.push(r);
      last.srcEnd = Math.max(last.srcEnd, srcEnd);
    } else {
      clusters.push({
        regions: [r],
        srcStart: r.srcStart,
        srcEnd,
        align: "proportional",
        hasRepeat: r.repeatOnAxis,
      });
    }
  }
  clusters.forEach((c) => {
    c.align = clusterAlign(c.regions);
  });

  // 1) Place pinned clusters in source order.
  let lastPinnedDstEnd = 0;
  clusters.forEach((c) => {
    if (c.align === "proportional") return;
    const length = Math.min(clusterDstLen(c), dstLen);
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

    const totalClusterLen = group.reduce((s, c) => s + clusterDstLen(c), 0);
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
      const cLen = clusterDstLen(c);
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
    for (const r of c.regions) {
      const offset = r.srcStart - c.srcStart;
      const dstStart = c.dstStart + offset;
      const clusterDstEnd = c.dstStart + c.dstLen;
      const maxLen = clusterDstEnd - dstStart;
      const length = Math.min(r.dstLength, Math.max(0, maxLen));
      if (length <= 0 || dstStart < 0 || dstStart >= dstLen) continue;
      out[r.index] = {
        index: r.index,
        srcStart: r.srcStart,
        srcLength: r.srcLength,
        length,
        dstStart,
      };
    }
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
  /** Canvas background color. Source cells matching this color are treated as
   *  background and ignored by the proportional-placement pass. */
  backgroundColor?: string | null;
}

function regionAxisAlign(r: GradingRegion, axis: "x" | "y"): Align {
  if (r.type === "anchor") {
    return axisAlignment(r.alignment ?? defaultAnchorAlignment(), axis);
  }
  return "proportional";
}

function regionRepeatOnAxis(r: GradingRegion, axis: "x" | "y"): boolean {
  if (r.type !== "repeat") return false;
  const cfg = r.repeat ?? defaultRepeatConfig();
  return axis === "x" ? cfg.direction.horizontal : cfg.direction.vertical;
}

function regionRepeatWhole(r: GradingRegion): boolean {
  if (r.type !== "repeat") return false;
  return (r.repeat ?? defaultRepeatConfig()).mode === "whole";
}

/**
 * Build the destination grid. Cells inside placed regions are copied 1:1 from
 * the source (or tiled, for repeat regions on that axis); everything else is
 * blank (null). Selection / guidelines are cleared.
 */
export function resampleGrid<S extends { colors: CellLayer; symbols: CellLayer }>(
  input: ResampleInput<S>,
): S & { colors: CellLayer; symbols: CellLayer; selection: null; guidelines: [] } {
  const { state, srcRows, srcCols, dstRows, dstCols, anchors, backgroundColor } = input;
  const bgKey = backgroundColor ? backgroundColor.toLowerCase() : null;
  const regions = anchors ?? [];

  const colors = blankLayer(dstRows, dstCols);
  const symbols = blankLayer(dstRows, dstCols);

  if (regions.length === 0) {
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
      srcLength: r.width,
      dstLength: r.width,
      align: regionAxisAlign(r, "x"),
      repeatOnAxis: regionRepeatOnAxis(r, "x"),
      repeatWhole: regionRepeatWhole(r),
    })),
  );
  const rowPlaced = placeAxis(
    srcRows,
    dstRows,
    regions.map((r, i) => ({
      index: i,
      srcStart: r.y,
      srcLength: r.height,
      dstLength: r.height,
      align: regionAxisAlign(r, "y"),
      repeatOnAxis: regionRepeatOnAxis(r, "y"),
      repeatWhole: regionRepeatWhole(r),
    })),
  );

  // Priority: anchors > growth > repeats. Process highest priority first
  // and skip cells already written, so a higher-priority region's content
  // never gets overwritten by an overlapping lower-priority region.
  const priority = (t: GradingRegion["type"]) =>
    t === "anchor" ? 0 : t === "growth" ? 1 : 2;
  const order = regions
    .map((_, i) => i)
    .sort((a, b) => priority(regions[a].type) - priority(regions[b].type));

  // Build an occupancy mask of every placed region's destination rect.
  // Repeat tiling must not invade another region's rect — even when that
  // rect contains "empty" (null) background cells (e.g. an anchor over a
  // blank area). Without this, a neighbouring repeat would happily tile
  // through the blank cells because they pass the `=== null` check.
  const claimed: boolean[][] = new Array(dstRows);
  for (let r = 0; r < dstRows; r++) claimed[r] = new Array(dstCols).fill(false);
  regions.forEach((_, i) => {
    const cp = colPlaced[i];
    const rp = rowPlaced[i];
    if (!cp || !rp) return;
    for (let dr = 0; dr < rp.length; dr++) {
      const dstR = rp.dstStart + dr;
      if (dstR < 0 || dstR >= dstRows) continue;
      for (let dc = 0; dc < cp.length; dc++) {
        const dstC = cp.dstStart + dc;
        if (dstC < 0 || dstC >= dstCols) continue;
        claimed[dstR][dstC] = true;
      }
    }
  });

  order.forEach((i) => {
    const cp = colPlaced[i];
    const rp = rowPlaced[i];
    if (!cp || !rp) return;
    for (let dr = 0; dr < rp.length; dr++) {
      const sr = rp.srcStart + (rp.srcLength > 0 ? dr % rp.srcLength : 0);
      const dstR = rp.dstStart + dr;
      if (dstR < 0 || dstR >= dstRows) continue;
      const colorRow = state.colors[sr] ?? [];
      const symRow = state.symbols[sr] ?? [];
      for (let dc = 0; dc < cp.length; dc++) {
        const sc = cp.srcStart + (cp.srcLength > 0 ? dc % cp.srcLength : 0);
        const dstC = cp.dstStart + dc;
        if (dstC < 0 || dstC >= dstCols) continue;
        if (colors[dstR][dstC] !== null || symbols[dstR][dstC] !== null) continue;
        colors[dstR][dstC] = colorRow[sc] ?? null;
        symbols[dstR][dstC] = symRow[sc] ?? null;
      }
    }
  });

  // Post-pass: each repeat region extends outward from its placed rect into
  // adjacent blank cells along its active axes, stopping per-row/col at the
  // first non-blank cell (another region or another repeat that already
  // claimed this space). This keeps every repeat visible — they share the
  // canvas instead of one overwriting the other's tiling zone.
  regions.forEach((rg, i) => {
    if (rg.type !== "repeat") return;
    const cp = colPlaced[i];
    const rp = rowPlaced[i];
    if (!cp || !rp || cp.srcLength <= 0 || rp.srcLength <= 0) return;
    const cfg = rg.repeat ?? defaultRepeatConfig();
    const horiz = cfg.direction.horizontal;
    const vert = cfg.direction.vertical;
    if (!horiz && !vert) return;
    const whole = cfg.mode === "whole";

    const srLen = rp.srcLength;
    const scLen = cp.srcLength;

    const canWrite = (dstR: number, dstC: number): boolean => {
      if (dstR < 0 || dstR >= dstRows || dstC < 0 || dstC >= dstCols) return false;
      if (colors[dstR][dstC] !== null || symbols[dstR][dstC] !== null) return false;
      const inOwnRect =
        dstR >= rp.dstStart && dstR < rp.dstStart + rp.length &&
        dstC >= cp.dstStart && dstC < cp.dstStart + cp.length;
      if (!inOwnRect && claimed[dstR][dstC]) return false;
      return true;
    };

    const writeAt = (dstR: number, dstC: number) => {
      const rowOffset = dstR - rp.dstStart;
      const colOffset = dstC - cp.dstStart;
      const sr = rp.srcStart + ((rowOffset % srLen) + srLen) % srLen;
      const sc = cp.srcStart + ((colOffset % scLen) + scLen) % scLen;
      colors[dstR][dstC] = (state.colors[sr] ?? [])[sc] ?? null;
      symbols[dstR][dstC] = (state.symbols[sr] ?? [])[sc] ?? null;
    };

    const tileAt = (dstR: number, dstC: number): boolean => {
      if (!canWrite(dstR, dstC)) return false;
      writeAt(dstR, dstC);
      return true;
    };

    const bandRowStart = rp.dstStart;
    const bandRowEnd = rp.dstStart + rp.length;
    const bandColStart = cp.dstStart;
    const bandColEnd = cp.dstStart + cp.length;

    if (horiz) {
      let rightWall = dstCols;
      let allowLeft = true;
      regions.forEach((other, j) => {
        if (j === i || other.type !== "repeat") return;
        const ocp = colPlaced[j];
        const orp = rowPlaced[j];
        if (!ocp || !orp) return;
        const ocfg = other.repeat ?? defaultRepeatConfig();
        if (!ocfg.direction.horizontal) return;
        const rowsOverlap =
          orp.dstStart < bandRowEnd && orp.dstStart + orp.length > bandRowStart;
        if (!rowsOverlap) return;
        if (ocp.dstStart >= bandColEnd) {
          if (ocp.dstStart < rightWall) rightWall = ocp.dstStart;
        } else if (ocp.dstStart + ocp.length <= bandColStart) {
          allowLeft = false;
        }
      });

      if (whole) {
        // "Only full repeats": extend in whole srcLength-wide blocks spanning
        // the entire row band. If any cell in the block can't be written,
        // skip the block and stop extending in that direction.
        const tryBlockH = (startCol: number): boolean => {
          for (let dstR = bandRowStart; dstR < bandRowEnd; dstR++) {
            for (let dc = 0; dc < scLen; dc++) {
              if (!canWrite(dstR, startCol + dc)) return false;
            }
          }
          for (let dstR = bandRowStart; dstR < bandRowEnd; dstR++) {
            for (let dc = 0; dc < scLen; dc++) writeAt(dstR, startCol + dc);
          }
          return true;
        };
        for (let startCol = bandColEnd; startCol + scLen <= rightWall; startCol += scLen) {
          if (!tryBlockH(startCol)) break;
        }
        if (allowLeft) {
          for (let startCol = bandColStart - scLen; startCol >= 0; startCol -= scLen) {
            if (!tryBlockH(startCol)) break;
          }
        }
      } else {
        for (let dstR = bandRowStart; dstR < bandRowEnd; dstR++) {
          for (let dstC = bandColEnd; dstC < rightWall; dstC++) {
            if (!tileAt(dstR, dstC)) break;
          }
          if (!allowLeft) continue;
          for (let dstC = bandColStart - 1; dstC >= 0; dstC--) {
            if (!tileAt(dstR, dstC)) break;
          }
        }
      }
    }

    if (vert) {
      const colLo = horiz ? 0 : bandColStart;
      const colHi = horiz ? dstCols : bandColEnd;

      if (whole) {
        const tryBlockV = (startRow: number): boolean => {
          for (let dr = 0; dr < srLen; dr++) {
            for (let dstC = colLo; dstC < colHi; dstC++) {
              if (!canWrite(startRow + dr, dstC)) return false;
            }
          }
          for (let dr = 0; dr < srLen; dr++) {
            for (let dstC = colLo; dstC < colHi; dstC++) writeAt(startRow + dr, dstC);
          }
          return true;
        };
        for (let startRow = bandRowEnd; startRow + srLen <= dstRows; startRow += srLen) {
          if (!tryBlockV(startRow)) break;
        }
        for (let startRow = bandRowStart - srLen; startRow >= 0; startRow -= srLen) {
          if (!tryBlockV(startRow)) break;
        }
      } else {
        for (let dstC = colLo; dstC < colHi; dstC++) {
          for (let dstR = bandRowEnd; dstR < dstRows; dstR++) {
            if (!tileAt(dstR, dstC)) break;
          }
          for (let dstR = bandRowStart - 1; dstR >= 0; dstR--) {
            if (!tileAt(dstR, dstC)) break;
          }
        }
      }
    }
  });


  // Proportional placement of "free" pattern stitches: any non-background
  // source cell that does not belong to any defined region keeps its relative
  // position in the resized grid. Background cells (null, or color equal to
  // the canvas background) are ignored. Destination cells already written
  // by a region (or claimed by a region's rect) are not overwritten.
  const srcClaimed: boolean[][] = new Array(srcRows);
  for (let r = 0; r < srcRows; r++) srcClaimed[r] = new Array(srcCols).fill(false);
  regions.forEach((rg) => {
    for (let r = 0; r < rg.height; r++) {
      const sr = rg.y + r;
      if (sr < 0 || sr >= srcRows) continue;
      for (let c = 0; c < rg.width; c++) {
        const sc = rg.x + c;
        if (sc < 0 || sc >= srcCols) continue;
        srcClaimed[sr][sc] = true;
      }
    }
  });

  const isBgColor = (v: string | null): boolean => {
    if (v === null) return true;
    if (bgKey === null) return false;
    return v.toLowerCase() === bgKey;
  };

  for (let sr = 0; sr < srcRows; sr++) {
    const colorRow = state.colors[sr] ?? [];
    const symRow = state.symbols[sr] ?? [];
    for (let sc = 0; sc < srcCols; sc++) {
      if (srcClaimed[sr][sc]) continue;
      const colorVal = colorRow[sc] ?? null;
      const symVal = symRow[sc] ?? null;
      const hasPatternColor = !isBgColor(colorVal);
      const hasSymbol = symVal !== null;
      if (!hasPatternColor && !hasSymbol) continue;
      const dstR = Math.min(
        dstRows - 1,
        Math.max(0, Math.floor(((sr + 0.5) / srcRows) * dstRows)),
      );
      const dstC = Math.min(
        dstCols - 1,
        Math.max(0, Math.floor(((sc + 0.5) / srcCols) * dstCols)),
      );
      if (claimed[dstR][dstC]) continue;
      if (colors[dstR][dstC] !== null || symbols[dstR][dstC] !== null) continue;
      if (hasPatternColor) colors[dstR][dstC] = colorVal;
      if (hasSymbol) symbols[dstR][dstC] = symVal;
    }
  }

  return { ...state, colors, symbols, selection: null, guidelines: [] };
}
