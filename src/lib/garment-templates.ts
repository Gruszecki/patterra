// Browser-safe garment template math: size table (cm), gauge → stitches/rows,
// and per-piece shape masks. Mask convention: true = cell is OUTSIDE the
// garment shape (locked, never painted). Row 0 is the top of the chart.

import type { Guideline } from "@/lib/guidelines";
import { NO_STITCH, isNoStitch } from "@/lib/palette";

export type SweaterSizeId = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type PieceId = "front" | "back" | "sleeve";
export type SweaterConstruction = "raglan" | "set-in";
export const PIECE_IDS: PieceId[] = ["front", "back", "sleeve"];

export interface SweaterSize {
  id: SweaterSizeId;
  /** Finished chest circumference, ease included. */
  chest: number;
  /** Hem to shoulder. */
  length: number;
  /** Cuff to underarm. */
  sleeve: number;
  upperArm: number;
  cuff: number;
  armhole: number;
  shoulders: number;
  neckWidth: number;
  frontNeck: number;
  sleeveCap: number;
}

export const SWEATER_SIZES: SweaterSize[] = [
  { id: "XS", chest: 86, length: 58, sleeve: 44, upperArm: 30, cuff: 20, armhole: 18, shoulders: 34, neckWidth: 17, frontNeck: 7, sleeveCap: 12 },
  { id: "S", chest: 94, length: 60, sleeve: 45, upperArm: 32, cuff: 21, armhole: 19, shoulders: 36, neckWidth: 17.5, frontNeck: 7, sleeveCap: 13 },
  { id: "M", chest: 102, length: 62, sleeve: 46, upperArm: 34, cuff: 22, armhole: 20, shoulders: 38, neckWidth: 18, frontNeck: 7.5, sleeveCap: 13 },
  { id: "L", chest: 110, length: 64, sleeve: 47, upperArm: 36, cuff: 23, armhole: 21, shoulders: 40, neckWidth: 18.5, frontNeck: 7.5, sleeveCap: 14 },
  { id: "XL", chest: 120, length: 66, sleeve: 48, upperArm: 39, cuff: 24, armhole: 22, shoulders: 42, neckWidth: 19, frontNeck: 8, sleeveCap: 14 },
  { id: "XXL", chest: 130, length: 68, sleeve: 48, upperArm: 42, cuff: 25, armhole: 23, shoulders: 44, neckWidth: 19.5, frontNeck: 8, sleeveCap: 15 },
];

const BACK_NECK = 2;
const RIB = 5;
const ARMHOLE_SHAPING = 4;
const CAP_TOP = 8;

export function getSize(id: string): SweaterSize {
  return SWEATER_SIZES.find((s) => s.id === id) ?? SWEATER_SIZES[2];
}

export function cmToStitches(cm: number, perTenCm: number): number {
  return Math.max(1, Math.round((cm / 10) * perTenCm));
}

/** Finished piece size in cm. */
export function pieceSizeCm(size: SweaterSize, piece: PieceId, construction: SweaterConstruction = "raglan"): { width: number; height: number } {
  if (piece === "sleeve") return { width: size.upperArm, height: size.sleeve + (construction === "raglan" ? size.armhole : size.sleeveCap) };
  return { width: size.chest / 2, height: size.length };
}

export function pieceCounts(size: SweaterSize, piece: PieceId, stitchGauge: number, rowGauge: number, construction: SweaterConstruction = "raglan") {
  const cm = pieceSizeCm(size, piece, construction);
  return { cols: cmToStitches(cm.width, stitchGauge), rows: cmToStitches(cm.height, rowGauge) };
}

/** Garment width (cm) at height h (cm from the bottom edge); also returns a neck gap half-width. */
export function pieceWidthAt(size: SweaterSize, piece: PieceId, h: number, construction: SweaterConstruction = "raglan"): { width: number; neckHalf: number } {
  if (piece === "sleeve") {
    const rise = size.sleeve - RIB;
    if (h <= RIB) return { width: size.cuff, neckHalf: 0 };
    if (h <= size.sleeve) {
      const t = Math.min(1, (h - RIB) / Math.max(1, rise - 3));
      return { width: size.cuff + (size.upperArm - size.cuff) * t, neckHalf: 0 };
    }
    if (construction === "raglan") {
      const t = Math.min(1, Math.max(0, (h - size.sleeve) / size.armhole));
      return { width: size.upperArm + (CAP_TOP - size.upperArm) * t, neckHalf: 0 };
    }
    const t = Math.min(1, (h - size.sleeve) / size.sleeveCap);
    return { width: CAP_TOP + (size.upperArm - CAP_TOP) * Math.cos((t * Math.PI) / 2), neckHalf: 0 };
  }
  const half = size.chest / 2;
  let width = half;
  const armStart = size.length - size.armhole;
  if (h > armStart) {
    if (construction === "raglan") {
      // Straight raglan edges, from the full-width underarm to the neckline.
      const topWidth = size.neckWidth + 4;
      width = half + (topWidth - half) * Math.min(1, (h - armStart) / size.armhole);
    } else {
      const inset = Math.max(0, (half - size.shoulders) / 2);
      width = half - 2 * inset * Math.min(1, (h - armStart) / ARMHOLE_SHAPING);
    }
  }
  const depth = piece === "front" ? size.frontNeck : BACK_NECK;
  let neckHalf = 0;
  if (h > size.length - depth) {
    const t = Math.min(1, (h - (size.length - depth)) / depth);
    neckHalf = (size.neckWidth / 2) * (0.4 + 0.6 * Math.sqrt(t));
  }
  return { width, neckHalf };
}

export function buildMask(size: SweaterSize, piece: PieceId, stitchGauge: number, rowGauge: number, construction: SweaterConstruction = "raglan"): boolean[][] {
  const { rows, cols } = pieceCounts(size, piece, stitchGauge, rowGauge, construction);
  const stPerCm = stitchGauge / 10;
  const rowPerCm = rowGauge / 10;
  const mask: boolean[][] = [];
  for (let r = 0; r < rows; r++) {
    const h = (rows - r - 0.5) / rowPerCm;
    const { width, neckHalf } = pieceWidthAt(size, piece, h, construction);
    const halfSts = (width * stPerCm) / 2;
    const neckSts = neckHalf * stPerCm;
    const row: boolean[] = [];
    for (let c = 0; c < cols; c++) {
      const dx = Math.abs(c + 0.5 - cols / 2);
      row.push(dx > halfSts || dx < neckSts);
    }
    mask.push(row);
  }
  return mask;
}

export interface TemplatePiece {
  rows: number;
  cols: number;
  colors: (string | null)[][];
  symbols: (string | null)[][];
  guidelines: Guideline[];
}

export interface GarmentTemplate {
  kind: "sweater";
  /** Missing on saved templates made before raglan support. */
  construction?: SweaterConstruction;
  size: SweaterSizeId;
  stitchGauge: number;
  rowGauge: number;
  active: PieceId;
  pieces: Record<PieceId, TemplatePiece>;
  /** True once the shape is stored as editable No Stitch cells instead of a locked mask. */
  editableShape?: boolean;
}

const emptyLayer = (rows: number, cols: number) =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => null as string | null));

export const RIB_LINE_COLOR = "#dc2626";

/** Red solid line marking where the bottom ribbing (hem / cuff) ends on a piece. */
export function ribGuidelines(size: SweaterSize, piece: PieceId, stitchGauge: number, rowGauge: number, construction: SweaterConstruction = "raglan"): Guideline[] {
  const mask = buildMask(size, piece, stitchGauge, rowGauge, construction);
  const rows = mask.length;
  const ribRows = Math.min(rows, Math.max(1, Math.round((RIB / 10) * rowGauge)));
  const y = rows - ribRows;
  const row = mask[Math.min(rows - 1, y)] ?? [];
  const first = row.indexOf(false);
  const last = row.lastIndexOf(false);
  if (first < 0) return [];
  return [{ id: `rib-${piece}`, x0: first, y0: y, x1: last + 1, y1: y, color: RIB_LINE_COLOR, style: "solid" }];
}

export function createSweaterTemplate(sizeId: SweaterSizeId, stitchGauge: number, rowGauge: number): GarmentTemplate {
  const size = getSize(sizeId);
  const pieces = {} as Record<PieceId, TemplatePiece>;
  for (const id of PIECE_IDS) {
    const { rows, cols } = pieceCounts(size, id, stitchGauge, rowGauge);
    const mask = buildMask(size, id, stitchGauge, rowGauge, "raglan");
    const colors = mask.length === rows ? mask.map((r) => r.map((out) => (out ? NO_STITCH : null))) : emptyLayer(rows, cols);
    pieces[id] = { rows, cols, colors, symbols: emptyLayer(rows, cols), guidelines: ribGuidelines(size, id, stitchGauge, rowGauge) };
  }
  return { kind: "sweater", construction: "raglan", size: sizeId, stitchGauge, rowGauge, active: "front", pieces, editableShape: true };
}

export function isGarmentTemplate(v: unknown): v is GarmentTemplate {
  const t = v as GarmentTemplate | null;
  return !!t && t.kind === "sweater" && !!t.pieces && PIECE_IDS.every((p) => Array.isArray(t.pieces[p]?.colors));
}

/** Clear any painted cells that fall outside the mask. Returns the same layer when nothing changed. */
export function clipLayer(layer: (string | null)[][], mask: boolean[][] | null): (string | null)[][] {
  if (!mask) return layer;
  let out: (string | null)[][] | null = null;
  for (let r = 0; r < layer.length; r++) {
    const row = layer[r];
    const m = mask[r];
    if (!row || !m) continue;
    for (let c = 0; c < row.length; c++) {
      if (m[c] && row[c] !== null) {
        if (!out) out = layer.map((x) => x.slice());
        out[r][c] = null;
      }
    }
  }
  return out ?? layer;
}

export function templateHasPaint(t: GarmentTemplate): boolean {
  return PIECE_IDS.some((p) => t.pieces[p].colors.some((row) => row.some((v) => v !== null && !isNoStitch(v))) || t.pieces[p].symbols.some((row) => row.some((v) => v !== null)));
}

/** Paint a locked mask into a layer as No Stitch cells (legacy templates → editable shape). */
export function bakeShape(layer: (string | null)[][], mask: boolean[][] | null): (string | null)[][] {
  if (!mask) return layer;
  return layer.map((row, r) => row.map((v, c) => (mask[r]?.[c] ? NO_STITCH : v)));
}

/** Convert a legacy masked template so every piece stores its shape as No Stitch paint. */
export function makeTemplateEditable(t: GarmentTemplate): GarmentTemplate {
  if (t.editableShape) return t;
  const size = getSize(t.size);
  const pieces = { ...t.pieces };
  for (const id of PIECE_IDS) {
    const p = pieces[id];
    const mask = buildMask(size, id, t.stitchGauge, t.rowGauge, t.construction ?? "set-in");
    if (mask.length !== p.rows || (mask[0]?.length ?? 0) !== p.cols) continue;
    pieces[id] = { ...p, colors: bakeShape(p.colors, mask), symbols: clipLayer(p.symbols, mask) };
  }
  return { ...t, pieces, editableShape: true };
}
