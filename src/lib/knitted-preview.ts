import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { renderYarnTile, type YarnCurve, type YarnLighting } from "./yarn-renderer";
export type { YarnLighting } from "./yarn-renderer";

export function knitDimensions(config: Pick<CanvasConfig, "rows" | "cols" | "stitchGauge" | "rowGauge">) {
  const cellHeight = 24;
  const cellWidth = cellHeight * Math.max(1, config.rowGauge) / Math.max(1, config.stitchGauge);
  return { cellWidth, cellHeight, width: config.cols * cellWidth, height: config.rows * cellHeight };
}

export function knitCellColor(grid: (string | null)[][], row: number, col: number, background: string) {
  return grid[row]?.[col] || background;
}

export function knitVisibleRange(offset: number, viewport: number, cell: number, count: number) {
  return { start: Math.max(0, Math.floor(-offset / cell) - 1), end: Math.min(count, Math.ceil((viewport - offset) / cell) + 1) };
}

/** Deterministic hash of a stitch position into [0, 1). */
export function knitHash(row: number, col: number, salt = 0) {
  let h = (Math.imul(row + 1, 374761393) ^ Math.imul(col + 1, 668265263) ^ Math.imul(salt + 1, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const KNIT_VARIANTS = 4;

export type StitchKind = "knit" | "purl";

/** Only the Purl (dot) symbol renders as a purl bump; everything else stays a V. */
export function knitStitchKind(symbols: (string | null)[][] | undefined, row: number, col: number): StitchKind {
  return symbols?.[row]?.[col] === "p-dot" ? "purl" : "knit";
}

/** Each tile extends beyond its cell so adjacent rows genuinely interlock. */
export function createKnitTile(color: string, lighting: YarnLighting, variant = 0, detailed = true): HTMLCanvasElement {
  const lean = (variant - 1.5) * 1.6;
  const curves: YarnCurve[] = [
    [[39 + lean, -10], [25, 83], [60, 177], [100, 261]],
    [[153 + lean, -10], [167, 83], [132, 177], [92, 261]],
  ];
  return renderYarnTile(192, 288, curves, 25, color, lighting, variant * 7919, detailed);
}

/** Purl has a raised transverse loop with tucked legs, not a floating bar. */
export function createPurlTile(color: string, lighting: YarnLighting, variant = 0, detailed = true): HTMLCanvasElement {
  const lift = (variant - 1.5) * 2;
  const curves: YarnCurve[] = [
    [[65, 206], [53, 147], [53, 105], [39, 76]],
    [[175, 206], [187, 147], [187, 105], [201, 76]],
    [[12, 117 + lift], [60, 61 + lift], [180, 61 - lift], [228, 117 - lift]],
  ];
  return renderYarnTile(240, 192, curves, 24, color, lighting, variant * 104729, detailed);
}
