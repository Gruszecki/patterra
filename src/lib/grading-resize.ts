// Pure resampling helpers for the grading workspace.
//
// Anchor-aware nearest-neighbour resampling: anchor regions keep their
// original size (no stretching inside) and are placed at a target position
// derived from their alignment. The remaining "gap" runs between anchors
// (and from the edges) are resampled with nearest-neighbour so the
// surrounding space expands/contracts around the anchors.
//
// Repeat / Growth regions are still ignored at this stage and only used as
// visual annotations.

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

interface AnchorAxis {
  /** Source start index, inclusive. */
  srcStart: number;
  /** Length in cells. */
  length: number;
  /** Destination start index, inclusive. */
  dstStart: number;
}

/** Pick anchor alignment for one axis. */
function axisAlignment(align: AnchorAlignment, axis: "x" | "y"): "start" | "end" | "center" {
  if (align.both === "center") return "center";
  if (axis === "x") {
    if (align.horizontal === "left") return "start";
    if (align.horizontal === "right") return "end";
    if (align.horizontal === "center-h") return "center";
    return "start";
  }
  if (align.vertical === "top") return "start";
  if (align.vertical === "bottom") return "end";
  if (align.vertical === "center-v") return "center";
  return "start";
}

/**
 * Compute the per-axis index map from destination index → source index.
 * Anchors keep their length; gaps between/around them are linearly resampled.
 * If anchors overflow the destination, later anchors are clipped/skipped.
 */
function buildAxisMap(
  srcLen: number,
  dstLen: number,
  anchorsRaw: Array<{ srcStart: number; length: number; align: "start" | "end" | "center" }>,
): number[] {
  // Place anchors on the destination axis. Sort by source position so gaps
  // are well-defined.
  const sorted = [...anchorsRaw].sort((a, b) => a.srcStart - b.srcStart);
  const placed: AnchorAxis[] = [];
  for (const a of sorted) {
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
    // Clamp into destination and avoid overlapping previously placed anchor.
    const minStart = placed.length === 0 ? 0 : placed[placed.length - 1].dstStart + placed[placed.length - 1].length;
    dstStart = Math.max(minStart, Math.min(dstStart, dstLen - length));
    if (dstStart < 0 || dstStart + length > dstLen) continue;
    placed.push({ srcStart: a.srcStart, length, dstStart });
  }

  // Build dst→src map. Iterate "segments": [gap] [anchor] [gap] [anchor] ... [gap]
  const map = new Array<number>(dstLen);
  let dstCursor = 0;
  let srcCursor = 0;
  const writeGap = (dstFrom: number, dstTo: number, srcFrom: number, srcTo: number) => {
    const dLen = dstTo - dstFrom;
    const sLen = Math.max(0, srcTo - srcFrom);
    for (let i = 0; i < dLen; i++) {
      const s = sLen === 0
        ? Math.min(srcLen - 1, Math.max(0, srcFrom - 1))
        : srcFrom + Math.min(sLen - 1, Math.floor((i * sLen) / dLen));
      map[dstFrom + i] = Math.max(0, Math.min(srcLen - 1, s));
    }
  };
  for (const a of placed) {
    writeGap(dstCursor, a.dstStart, srcCursor, a.srcStart);
    for (let i = 0; i < a.length; i++) {
      map[a.dstStart + i] = a.srcStart + i;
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
  /** Optional anchor regions to preserve. Non-anchor regions are ignored. */
  anchors?: GradingRegion[];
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
  const anchorRects = (anchors ?? []).filter((r) => r.type === "anchor");
  const colMap = anchorRects.length === 0
    ? plainNearest(srcCols, dstCols)
    : buildAxisMap(
        srcCols,
        dstCols,
        anchorRects.map((r) => ({
          srcStart: r.x,
          length: r.width,
          align: axisAlignment(r.alignment ?? defaultAnchorAlignment(), "x"),
        })),
      );
  const rowMap = anchorRects.length === 0
    ? plainNearest(srcRows, dstRows)
    : buildAxisMap(
        srcRows,
        dstRows,
        anchorRects.map((r) => ({
          srcStart: r.y,
          length: r.height,
          align: axisAlignment(r.alignment ?? defaultAnchorAlignment(), "y"),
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
