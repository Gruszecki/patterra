// Pure resampling helpers for the grading workspace.
//
// POC strategy: nearest-neighbour index mapping per axis. We grow the chart
// by duplicating rows/columns, or shrink it by dropping them. This keeps
// every stitch as a whole stitch (knit-correct) without inventing sub-stitch
// pixels. It is intentionally region-unaware — Anchor / Repeat / Growth
// regions are ignored at this stage and only used as visual annotations.

import type { CanvasConfig } from "@/components/CanvasConfigPanel";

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

function resampleLayer(
  src: CellLayer,
  srcRows: number,
  srcCols: number,
  dstRows: number,
  dstCols: number,
): CellLayer {
  return Array.from({ length: dstRows }, (_, r) => {
    const sr = Math.min(srcRows - 1, Math.floor((r * srcRows) / dstRows));
    return Array.from({ length: dstCols }, (_, c) => {
      const sc = Math.min(srcCols - 1, Math.floor((c * srcCols) / dstCols));
      return src[sr]?.[sc] ?? null;
    });
  });
}

export interface ResampleInput<S> {
  state: S & { colors: CellLayer; symbols: CellLayer };
  srcRows: number;
  srcCols: number;
  dstRows: number;
  dstCols: number;
}

/**
 * Resample the cell layers (colors + symbols) of a GridState-shaped object.
 * Selection and guidelines are cleared — they don't have meaningful semantics
 * after a resize in this POC.
 */
export function resampleGrid<S extends { colors: CellLayer; symbols: CellLayer }>(
  input: ResampleInput<S>,
): S & { colors: CellLayer; symbols: CellLayer; selection: null; guidelines: [] } {
  const { state, srcRows, srcCols, dstRows, dstCols } = input;
  return {
    ...state,
    colors: resampleLayer(state.colors, srcRows, srcCols, dstRows, dstCols),
    symbols: resampleLayer(state.symbols, srcRows, srcCols, dstRows, dstCols),
    selection: null,
    guidelines: [],
  };
}
