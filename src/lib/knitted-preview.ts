import { isNoStitch } from "@/lib/palette";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";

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

/** Photo sprite sheet: KNIT_VARIANTS greyscale cut-out V stitches (transparent background) side by side. */
export const PHOTO_TILE_W = 160, PHOTO_TILE_H = 200;

/** Tint one cut-out V with the chart colour, keeping its transparent background. */
export function createPhotoKnitTile(sheet: CanvasImageSource, color: string, variant: number): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = PHOTO_TILE_W; tile.height = PHOTO_TILE_H;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;
  const sx = variant * PHOTO_TILE_W;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, PHOTO_TILE_W, PHOTO_TILE_H);
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(sheet, sx, 0, PHOTO_TILE_W, PHOTO_TILE_H, 0, 0, PHOTO_TILE_W, PHOTO_TILE_H);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(sheet, sx, 0, PHOTO_TILE_W, PHOTO_TILE_H, 0, 0, PHOTO_TILE_W, PHOTO_TILE_H);
  ctx.globalCompositeOperation = "source-over";
  return tile;
}

export type StitchKind = "knit" | "purl";

/** Only the Purl (dot) symbol renders as a purl bump; everything else stays a V. */
export function knitStitchKind(symbols: (string | null)[][] | undefined, row: number, col: number): StitchKind {
  return symbols?.[row]?.[col] === "p-dot" ? "purl" : "knit";
}

const PW = 240, PH = 192;

/** A purl bump tile: a horizontal arched bar of yarn. */
export function createPurlTile(color: string, lighting: YarnLighting, variant = 0, detailed = true): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = detailed ? PW : PW / 4;
  tile.height = detailed ? PH : PH / 4;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;
  if (!detailed) ctx.scale(0.25, 0.25);
  ctx.lineCap = "round";
  const rand = rng(variant * 104729 + color.length * 17 + color.charCodeAt(1));
  const lift = (variant - 1.5) * 4;
  const P = [[22, 120 + lift], [70, 52], [170, 52], [218, 120 - lift]] as const;
  const at = (t: number) => {
    const u = 1 - t;
    return [
      u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0],
      u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1],
    ];
  };
  const curve = (dy: number) => {
    const p = new Path2D();
    p.moveTo(P[0][0], P[0][1] + dy);
    p.bezierCurveTo(P[1][0], P[1][1] + dy, P[2][0], P[2][1] + dy, P[3][0], P[3][1] + dy);
    return p;
  };
  ctx.strokeStyle = lighting.shadow; ctx.globalAlpha = 0.25; ctx.lineWidth = 78;
  ctx.stroke(curve(8));
  ctx.globalAlpha = 1; ctx.strokeStyle = color; ctx.lineWidth = 66;
  ctx.stroke(curve(0));
  ctx.globalCompositeOperation = "source-atop";
  ctx.strokeStyle = lighting.shadow; ctx.globalAlpha = 0.3; ctx.lineWidth = 20;
  ctx.stroke(curve(22));
  ctx.strokeStyle = lighting.highlight; ctx.globalAlpha = 0.34; ctx.lineWidth = 14;
  ctx.stroke(curve(-16));
  if (detailed) {
    for (let t = 0.06; t < 0.96; t += 0.085) {
      const [x, y] = at(t);
      ctx.globalAlpha = 0.14; ctx.strokeStyle = lighting.shadow; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 6, y - 32); ctx.quadraticCurveTo(x + 4, y, x + 12, y + 32); ctx.stroke();
      ctx.globalAlpha = 0.1; ctx.strokeStyle = lighting.highlight; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 12, y - 32); ctx.quadraticCurveTo(x - 2, y, x + 6, y + 32); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = color; ctx.lineWidth = 0.9;
    for (let i = 0; i < 70; i++) {
      const [x, y] = at(rand());
      const side = rand() < 0.5 ? -1 : 1;
      const sx = x + (rand() - 0.5) * 6, sy = y + side * (31 + rand() * 4);
      ctx.globalAlpha = 0.35 + rand() * 0.35;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + (rand() - 0.5) * 8, sy + side * 5, sx + (rand() - 0.5) * 12, sy + side * (6 + rand() * 8));
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return tile;
}

export interface YarnLighting { shadow: string; highlight: string }

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}

const TW = 192, TH = 288;

/** A yarn V-stitch tile, cached per color + variant; no browser work at import time. */
export function createKnitTile(color: string, lighting: YarnLighting, variant = 0, detailed = true): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = detailed ? TW : TW / 4;
  tile.height = detailed ? TH : TH / 4;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;
  if (!detailed) ctx.scale(0.25, 0.25);
  ctx.lineCap = "round";
  const rand = rng(variant * 7919 + color.length * 31 + color.charCodeAt(1));
  const strand = (mirror: boolean) => {
    ctx.save();
    if (mirror) { ctx.translate(TW, 0); ctx.scale(-1, 1); }
    const path = new Path2D();
    path.moveTo(38, 26);
    path.bezierCurveTo(34, 92, 60, 172, 94, 258);
    // Drop shadow under the strand (tucks under row above).
    ctx.strokeStyle = lighting.shadow;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 68;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 58;
    ctx.stroke(path);
    if (detailed) {
      // Clip to the strand body for plies and shading.
      ctx.save();
      const body = new Path2D();
      body.moveTo(38, 26); body.bezierCurveTo(34, 92, 60, 172, 94, 258);
      ctx.beginPath();
      // approximate clip with a wide stroke region by drawing to a mask via composite
      ctx.globalCompositeOperation = "source-atop";
      // core shading: dark outer edge, bright left
      ctx.strokeStyle = lighting.shadow; ctx.globalAlpha = 0.28; ctx.lineWidth = 18;
      const edge = new Path2D(); edge.moveTo(56, 28); edge.bezierCurveTo(54, 94, 80, 176, 110, 252); ctx.stroke(edge);
      ctx.strokeStyle = lighting.highlight; ctx.globalAlpha = 0.32; ctx.lineWidth = 14;
      const shine = new Path2D(); shine.moveTo(26, 30); shine.bezierCurveTo(26, 92, 50, 168, 82, 246); ctx.stroke(shine);
      // Ply twist: diagonal grooves along the strand.
      for (let t = 0.04; t < 0.98; t += 0.1) {
        const u = 1 - t;
        const x = u*u*u*38 + 3*u*u*t*34 + 3*u*t*t*60 + t*t*t*94;
        const y = u*u*u*26 + 3*u*u*t*92 + 3*u*t*t*172 + t*t*t*258;
        ctx.globalAlpha = 0.13; ctx.strokeStyle = lighting.shadow; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x - 30, y - 4); ctx.quadraticCurveTo(x, y + 6, x + 30, y + 16); ctx.stroke();
        ctx.globalAlpha = 0.1; ctx.strokeStyle = lighting.highlight; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 30, y - 10); ctx.quadraticCurveTo(x, y, x + 30, y + 10); ctx.stroke();
      }
      ctx.restore();
      // Fibre halo along edges.
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color; ctx.lineWidth = 0.9;
      for (let i = 0; i < 70; i++) {
        const t = rand(); const u = 1 - t;
        const x = u*u*u*38 + 3*u*u*t*34 + 3*u*t*t*60 + t*t*t*94;
        const y = u*u*u*26 + 3*u*u*t*92 + 3*u*t*t*172 + t*t*t*258;
        const side = rand() < 0.5 ? -1 : 1;
        const sx = x + side * (27 + rand() * 4), sy = y + (rand() - 0.5) * 6;
        ctx.globalAlpha = 0.35 + rand() * 0.35;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + side * 5, sy + (rand() - 0.5) * 8, sx + side * (6 + rand() * 8), sy + (rand() - 0.5) * 12);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
  strand(false);
  strand(true);
  // Occlusion where the row above overlaps the stitch top.
  ctx.globalCompositeOperation = "source-atop";
  const g = ctx.createLinearGradient(0, 0, 0, 70);
  g.addColorStop(0, lighting.shadow);
  g.addColorStop(1, "transparent");
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TW, 70);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return tile;
}

// ---------------------------------------------------------------------------
// Soft fabric edges: the outline of a knitted piece is rounded and fuzzy,
// never a hard staircase of cells.

/** A cell that actually holds a loop: inside the chart, not template-masked, not "No stitch". */
export function knitFabricAt(f: { rows: number; cols: number; grid: (string | null)[][]; outside?: boolean[][] | null }, r: number, c: number): boolean {
  if (r < 0 || c < 0 || r >= f.rows || c >= f.cols) return false;
  return !f.outside?.[r]?.[c] && !isNoStitch(f.grid[r]?.[c]);
}

export interface KnitEdgeGeometry {
  rows: number;
  cols: number;
  grid: (string | null)[][];
  outside?: boolean[][] | null;
  background: string;
  /** Cell size and fabric origin, in css px on screen. */
  cellW: number;
  cellH: number;
  left: number;
  top: number;
  /** Viewport size, in css px. */
  width: number;
  height: number;
}

const MASK_SCALE = 0.5;

function roundedCell(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: [number, number, number, number]) {
  const [tl, tr, br, bl] = r;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  if (tr > 0) ctx.arcTo(x + w, y, x + w, y + tr, tr);
  ctx.lineTo(x + w, y + h - br);
  if (br > 0) ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  ctx.lineTo(x + bl, y + h);
  if (bl > 0) ctx.arcTo(x, y + h, x, y + h - bl, bl);
  ctx.lineTo(x, y + tl);
  if (tl > 0) ctx.arcTo(x, y, x + tl, y, tl);
  ctx.closePath();
}

/**
 * Silhouette mask: every looped cell is filled, outer corners are rounded off
 * and the shape is blurred, so the fabric fades out instead of ending on a hard
 * grid line. Draw it over the finished fabric with "destination-in".
 */
export function createKnitEdgeMask(g: KnitEdgeGeometry): HTMLCanvasElement {
  const w = Math.max(1, Math.ceil(g.width * MASK_SCALE));
  const h = Math.max(1, Math.ceil(g.height * MASK_SCALE));
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const octx = out.getContext("2d");
  if (!octx) return out;
  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const ctx = src.getContext("2d");
  if (!ctx) return out;

  const cw = g.cellW * MASK_SCALE;
  const ch = g.cellH * MASK_SCALE;
  const R = Math.min(cw, ch) * 0.45;
  const INSET = Math.min(cw, ch) * 0.1;   // the outline sits just inside the cell grid
  const BUMP = Math.min(cw, ch) * 0.16;   // ...and each open stitch bulges a little past it
  const rows = knitVisibleRange(g.top, g.height, g.cellH, g.rows);
  const cols = knitVisibleRange(g.left, g.width, g.cellW, g.cols);
  ctx.fillStyle = "#fff";
  for (let r = rows.start; r < rows.end; r++) {
    for (let c = cols.start; c < cols.end; c++) {
      if (!knitFabricAt(g, r, c)) continue;
      const up = knitFabricAt(g, r - 1, c);
      const down = knitFabricAt(g, r + 1, c);
      const lft = knitFabricAt(g, r, c - 1);
      const rgt = knitFabricAt(g, r, c + 1);
      const x = (g.left + c * g.cellW) * MASK_SCALE;
      const y = (g.top + r * g.cellH) * MASK_SCALE;
      const x0 = x + (lft ? 0 : INSET), y0 = y + (up ? 0 : INSET);
      const x1 = x + cw - (rgt ? 0 : INSET), y1 = y + ch - (down ? 0 : INSET);
      roundedCell(ctx, x0, y0, x1 - x0, y1 - y0, [
        !up && !lft ? R : 0,
        !up && !rgt ? R : 0,
        !down && !rgt ? R : 0,
        !down && !lft ? R : 0,
      ]);
      ctx.fill();
      // Every exposed side finishes in a loop that bulges outwards, so the
      // outline is a chain of stitches instead of a straight cut.
      ctx.beginPath();
      if (!lft) ctx.ellipse(x0, y + ch / 2, BUMP, ch * 0.3, 0, 0, Math.PI * 2);
      if (!rgt) ctx.ellipse(x1, y + ch / 2, BUMP, ch * 0.3, 0, 0, Math.PI * 2);
      if (!up) ctx.ellipse(x + cw / 2, y0, cw * 0.3, BUMP, 0, 0, Math.PI * 2);
      if (!down) ctx.ellipse(x + cw / 2, y1, cw * 0.3, BUMP, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const blur = Math.min(4, Math.max(0.5, Math.min(cw, ch) * 0.22));
  if (typeof octx.filter === "string") {
    octx.filter = `blur(${blur.toFixed(2)}px)`;
    octx.drawImage(src, 0, 0);
  } else {
    // Browsers without canvas filters: a cheap 5-tap average.
    octx.globalAlpha = 0.5;
    octx.drawImage(src, 0, 0);
    octx.drawImage(src, blur, 0);
    octx.drawImage(src, -blur, 0);
    octx.drawImage(src, 0, blur);
    octx.drawImage(src, 0, -blur);
    octx.globalAlpha = 1;
  }
  return out;
}

/** Loose fibres poking past the silhouette, so the edge reads as yarn and not a cut-out. */
export function drawKnitEdgeFuzz(ctx: CanvasRenderingContext2D, g: KnitEdgeGeometry): void {
  const rows = knitVisibleRange(g.top, g.height, g.cellH, g.rows);
  const cols = knitVisibleRange(g.left, g.width, g.cellW, g.cols);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.35, Math.min(g.cellW, g.cellH) * 0.07);
  for (let r = rows.start; r < rows.end; r++) {
    for (let c = cols.start; c < cols.end; c++) {
      if (!knitFabricAt(g, r, c)) continue;
      const open = [!knitFabricAt(g, r, c - 1), !knitFabricAt(g, r, c + 1), !knitFabricAt(g, r - 1, c), !knitFabricAt(g, r + 1, c)];
      if (!open.some(Boolean)) continue;
      ctx.strokeStyle = knitCellColor(g.grid, r, c, g.background);
      const x = g.left + c * g.cellW;
      const y = g.top + r * g.cellH;
      for (let s = 0; s < 4; s++) {
        if (!open[s]) continue;
        for (let i = 0; i < 2; i++) {
          const k = s * 2 + i;
          const t = 0.2 + 0.6 * knitHash(r, c, 100 + k);
          const len = (0.1 + 0.45 * knitHash(r, c, 120 + k)) * (s < 2 ? g.cellW : g.cellH);
          const bend = (knitHash(r, c, 140 + k) - 0.5) * len;
          let sx = 0, sy = 0, ex = 0, ey = 0, qx = 0, qy = 0;
          if (s === 0) {
            sx = x + g.cellW * 0.15; sy = y + t * g.cellH; ex = x - len; ey = sy + bend; qx = x - len * 0.5; qy = sy + bend * 0.3;
          } else if (s === 1) {
            sx = x + g.cellW * 0.85; sy = y + t * g.cellH; ex = x + g.cellW + len; ey = sy + bend; qx = x + g.cellW + len * 0.5; qy = sy + bend * 0.3;
          } else if (s === 2) {
            sx = x + t * g.cellW; sy = y + g.cellH * 0.15; ex = sx + bend; ey = y - len; qx = sx + bend * 0.3; qy = y - len * 0.5;
          } else {
            sx = x + t * g.cellW; sy = y + g.cellH * 0.85; ex = sx + bend; ey = y + g.cellH + len; qx = sx + bend * 0.3; qy = y + g.cellH + len * 0.5;
          }
          ctx.globalAlpha = 0.2 + 0.3 * knitHash(r, c, 160 + k);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(qx, qy, ex, ey);
          ctx.stroke();
        }
      }
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function scaledGeometry(g: KnitEdgeGeometry, k: number): KnitEdgeGeometry {
  return { ...g, cellW: g.cellW * k, cellH: g.cellH * k, left: g.left * k, top: g.top * k, width: g.width * k, height: g.height * k };
}

/**
 * The loose fibres on their own layer, blurred, so they read as a soft halo
 * rather than individual hairs. Draw it over the fabric once the silhouette
 * mask has been applied.
 */
export function createKnitFuzzLayer(g: KnitEdgeGeometry): HTMLCanvasElement {
  const w = Math.max(1, Math.ceil(g.width * MASK_SCALE));
  const h = Math.max(1, Math.ceil(g.height * MASK_SCALE));
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const octx = out.getContext("2d");
  if (!octx) return out;
  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const ctx = src.getContext("2d");
  if (!ctx) return out;
  drawKnitEdgeFuzz(ctx, scaledGeometry(g, MASK_SCALE));
  const blur = Math.min(4, Math.max(0.5, Math.min(g.cellW, g.cellH) * MASK_SCALE * 0.22));
  if (typeof octx.filter === "string") {
    octx.filter = `blur(${blur.toFixed(2)}px)`;
    octx.drawImage(src, 0, 0);
  } else {
    octx.drawImage(src, 0, 0);
  }
  return out;
}
