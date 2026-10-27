// Browser-safe garment template math: size table (cm), gauge → stitches/rows,
// and per-piece shape masks. Mask convention: true = cell is OUTSIDE the
// garment shape (locked, never painted). Row 0 is the top of the chart.

import type { Guideline } from "@/lib/guidelines";
import { NO_STITCH, isNoStitch } from "@/lib/palette";

export type SweaterSizeId = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type PieceId = string;
export type SweaterConstruction = "raglan" | "set-in";
export const PIECE_IDS: PieceId[] = ["front", "back", "sleeve"];
export type TemplateKind = "sweater" | "slipover" | "hat" | "neckWarmer" | "hood" | "mittens";
export const TEMPLATE_KINDS: TemplateKind[] = ["sweater", "slipover", "hat", "neckWarmer", "hood", "mittens"];
/** Kinds offered in the Templates tab. Round-knit kinds stay loadable for saved patterns but are hidden until Patterra supports knitting in the round. */
export const GALLERY_TEMPLATE_KINDS: TemplateKind[] = ["sweater", "slipover"];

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
  kind: TemplateKind;
  /** Missing on saved templates made before raglan support. */
  construction?: SweaterConstruction;
  size: string;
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
  return !!t && TEMPLATE_KINDS.includes(t.kind) && !!t.pieces && kindPieces(t.kind).every((p) => Array.isArray(t.pieces[p]?.colors));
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
  return Object.keys(t.pieces).some((p) => t.pieces[p].colors.some((row) => row.some((v) => v !== null && !isNoStitch(v))) || t.pieces[p].symbols.some((row) => row.some((v) => v !== null)));
}

/** Paint a locked mask into a layer as No Stitch cells (legacy templates → editable shape). */
export function bakeShape(layer: (string | null)[][], mask: boolean[][] | null): (string | null)[][] {
  if (!mask) return layer;
  return layer.map((row, r) => row.map((v, c) => (mask[r]?.[c] ? NO_STITCH : v)));
}

/** Convert a legacy masked template so every piece stores its shape as No Stitch paint. */
export function makeTemplateEditable(t: GarmentTemplate): GarmentTemplate {
  if (t.editableShape || t.kind !== "sweater") return { ...t, editableShape: true };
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

// ---------------- Other garments (generic shape profiles) ----------------

export type MeasureKey = "chest" | "length" | "sleeve" | "head" | "height" | "neck" | "hand";

interface ShapeDef {
  /** Piece bounding box in cm. */
  cm: { width: number; height: number };
  /** x = cm from the vertical centre line, h = cm from the bottom edge. */
  inside: (x: number, h: number) => boolean;
  /** Rib band depth (cm) and which edge it sits on. */
  rib?: { cm: number; edge: "bottom" | "top" };
}

interface KindDef {
  pieces: PieceId[];
  sizes: string[];
  measures: (size: string) => { key: MeasureKey; cm: number }[];
  shape: (size: string, piece: PieceId) => ShapeDef;
}

const ACC_SIZES = ["S", "M", "L"];
const sizeIdx = (size: string) => { const i = ACC_SIZES.indexOf(size); return i < 0 ? 1 : i; };
const by = <T,>(size: string, vals: [T, T, T]): T => vals[sizeIdx(size)];

/** Half-width of a rounded dome top: full at t=0, 0 at t=1. */
const dome = (half: number, t: number) => { const u = Math.min(0.92, t); return half * Math.sqrt(1 - u * u); };

const KINDS: Record<Exclude<TemplateKind, "sweater">, KindDef> = {
  // Slipover / vest: front + back, deep armholes, V-neck front.
  slipover: {
    pieces: ["front", "back"],
    sizes: SWEATER_SIZES.map((s) => s.id),
    measures: (id) => { const s = getSize(id); return [{ key: "chest", cm: s.chest }, { key: "length", cm: s.length }]; },
    shape: (id, piece) => {
      const s = getSize(id);
      const half = s.chest / 4;
      const armStart = s.length - s.armhole - 2;
      const inset = Math.max(3, (s.chest / 2 - s.shoulders) / 2 + 1);
      const neckHalf = s.neckWidth / 2;
      return {
        cm: { width: s.chest / 2, height: s.length },
        rib: { cm: 4, edge: "bottom" },
        inside: (x, h) => {
          let w = half;
          if (h > armStart) w = half - inset * Math.sqrt(Math.min(1, (h - armStart) / 5));
          if (Math.abs(x) > w) return false;
          if (piece === "front") {
            const vStart = armStart + 1;
            if (h > vStart && Math.abs(x) < neckHalf * ((h - vStart) / (s.length - vStart))) return false;
          } else if (h > s.length - 2 && Math.abs(x) < neckHalf) return false;
          return true;
        },
      };
    },
  },
  // Beanie knit in the round: ribbed brim, rounded crown.
  hat: {
    pieces: ["hat"],
    sizes: ACC_SIZES,
    measures: (id) => [{ key: "head", cm: by(id, [52, 56, 60]) }, { key: "height", cm: by(id, [21, 22.5, 24]) }],
    shape: (id) => {
      const W = by(id, [52, 56, 60]) * 0.9;
      const H = by(id, [21, 22.5, 24]);
      const crown = by(id, [7, 7.5, 8]);
      return {
        cm: { width: W, height: H },
        rib: { cm: 5, edge: "bottom" },
        inside: (x, h) => Math.abs(x) <= (h <= H - crown ? W / 2 : dome(W / 2, (h - (H - crown)) / crown)),
      };
    },
  },
  // Neck warmer: ribbed collar at the top, longer curved bib in front.
  neckWarmer: {
    pieces: ["front", "back"],
    sizes: ACC_SIZES,
    measures: (id) => [{ key: "neck", cm: by(id, [52, 56, 60]) }, { key: "height", cm: by(id, [28, 30, 32]) }],
    shape: (id, piece) => {
      const neck = by(id, [52, 56, 60]) / 2;
      const bib = by(id, [40, 44, 48]);
      const H = piece === "front" ? by(id, [28, 30, 32]) : by(id, [20, 21, 22]);
      const collar = 10;
      const dip = piece === "front" ? 7 : 2.5;
      return {
        cm: { width: bib, height: H },
        rib: { cm: collar, edge: "top" },
        inside: (x, h) => {
          const fromTop = H - h;
          const w = fromTop <= collar ? neck / 2 : neck / 2 + (bib / 2 - neck / 2) * Math.sqrt(Math.min(1, (fromTop - collar) / 6));
          if (Math.abs(x) > w) return false;
          const u = Math.min(1, Math.abs(x) / (bib / 2));
          return h >= dip * u * u;
        },
      };
    },
  },
  // Hood with cowl: knit flat, ribbed cowl at the bottom, rounded top seam.
  hood: {
    pieces: ["hood"],
    sizes: ACC_SIZES,
    measures: (id) => [{ key: "head", cm: by(id, [52, 56, 60]) }, { key: "height", cm: by(id, [44, 46, 48]) }],
    shape: (id) => {
      const W = by(id, [52, 56, 60]) * 0.95;
      const H = by(id, [44, 46, 48]);
      const cowl = 14;
      const r = 8;
      return {
        cm: { width: W, height: H },
        rib: { cm: cowl, edge: "bottom" },
        inside: (x, h) => {
          const ax = Math.abs(x);
          if (h < cowl) return ax <= W / 2;
          const hw = W / 2 - 3;
          if (ax > hw) return false;
          // Rounded top corners where the hood is seamed.
          const cx = hw - r, cy = H - r;
          if (ax > cx && h > cy) return (ax - cx) ** 2 + (h - cy) ** 2 <= r * r;
          return true;
        },
      };
    },
  },
  // Mittens: hand with cuff and rounded tip, plus a thumb.
  mittens: {
    pieces: ["hand", "thumb"],
    sizes: ACC_SIZES,
    measures: (id) => [{ key: "hand", cm: by(id, [18, 20, 22]) }, { key: "length", cm: by(id, [24, 26, 28]) }],
    shape: (id, piece) => {
      if (piece === "thumb") {
        const W = by(id, [6.5, 7, 7.5]);
        const H = by(id, [5.5, 6, 6.5]);
        const tip = 2;
        return { cm: { width: W, height: H }, inside: (x, h) => Math.abs(x) <= (h <= H - tip ? W / 2 : dome(W / 2, (h - (H - tip)) / tip)) };
      }
      const W = by(id, [18, 20, 22]);
      const H = by(id, [24, 26, 28]);
      const cuff = 7;
      const tip = 4.5;
      return {
        cm: { width: W, height: H },
        rib: { cm: cuff, edge: "bottom" },
        inside: (x, h) => {
          const w = h < cuff ? W / 2 - 0.8 : h <= H - tip ? W / 2 : dome(W / 2, (h - (H - tip)) / tip);
          return Math.abs(x) <= w;
        },
      };
    },
  },
};

export function kindPieces(kind: TemplateKind): PieceId[] {
  return kind === "sweater" ? PIECE_IDS : KINDS[kind].pieces;
}

export function kindSizes(kind: TemplateKind): string[] {
  return kind === "sweater" ? SWEATER_SIZES.map((s) => s.id) : KINDS[kind].sizes;
}

export function kindMeasures(kind: TemplateKind, size: string): { key: MeasureKey; cm: number }[] {
  if (kind !== "sweater") return KINDS[kind].measures(size);
  const s = getSize(size);
  return [{ key: "chest", cm: s.chest }, { key: "length", cm: s.length }, { key: "sleeve", cm: s.sleeve }];
}

export function templatePieceCm(kind: TemplateKind, size: string, piece: PieceId, construction: SweaterConstruction = "raglan") {
  if (kind === "sweater") return pieceSizeCm(getSize(size), piece, construction);
  return KINDS[kind].shape(size, piece).cm;
}

export function templatePieceCounts(kind: TemplateKind, size: string, piece: PieceId, stitchGauge: number, rowGauge: number) {
  const cm = templatePieceCm(kind, size, piece);
  return { cols: cmToStitches(cm.width, stitchGauge), rows: cmToStitches(cm.height, rowGauge) };
}

/** Mask (true = outside) for any garment piece. */
export function templateMask(kind: TemplateKind, size: string, piece: PieceId, stitchGauge: number, rowGauge: number): boolean[][] {
  if (kind === "sweater") return buildMask(getSize(size), piece, stitchGauge, rowGauge, "raglan");
  const def = KINDS[kind].shape(size, piece);
  const { rows, cols } = templatePieceCounts(kind, size, piece, stitchGauge, rowGauge);
  const stPerCm = stitchGauge / 10;
  const rowPerCm = rowGauge / 10;
  return Array.from({ length: rows }, (_, r) => {
    const h = (rows - r - 0.5) / rowPerCm;
    return Array.from({ length: cols }, (_, c) => !def.inside((c + 0.5 - cols / 2) / stPerCm, h));
  });
}

function genericRibLine(kind: Exclude<TemplateKind, "sweater">, size: string, piece: PieceId, mask: boolean[][], rowGauge: number): Guideline[] {
  const rib = KINDS[kind].shape(size, piece).rib;
  const rows = mask.length;
  if (!rib || rows < 2) return [];
  const ribRows = Math.min(rows - 1, Math.max(1, Math.round((rib.cm / 10) * rowGauge)));
  const y = rib.edge === "bottom" ? rows - ribRows : ribRows;
  const row = mask[Math.min(rows - 1, rib.edge === "bottom" ? y : y - 1)] ?? [];
  const first = row.indexOf(false);
  const last = row.lastIndexOf(false);
  if (first < 0) return [];
  return [{ id: `rib-${piece}`, x0: first, y0: y, x1: last + 1, y1: y, color: RIB_LINE_COLOR, style: "solid" }];
}

export function createTemplate(kind: TemplateKind, size: string, stitchGauge: number, rowGauge: number): GarmentTemplate {
  if (kind === "sweater") return createSweaterTemplate(size as SweaterSizeId, stitchGauge, rowGauge);
  const pieces: Record<PieceId, TemplatePiece> = {};
  for (const id of KINDS[kind].pieces) {
    const mask = templateMask(kind, size, id, stitchGauge, rowGauge);
    const rows = mask.length;
    const cols = mask[0]?.length ?? 1;
    pieces[id] = {
      rows,
      cols,
      colors: mask.map((r) => r.map((out) => (out ? NO_STITCH : null))),
      symbols: emptyLayer(rows, cols),
      guidelines: genericRibLine(kind, size, id, mask, rowGauge),
    };
  }
  return { kind, size, stitchGauge, rowGauge, active: KINDS[kind].pieces[0], pieces, editableShape: true };
}
