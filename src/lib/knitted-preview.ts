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
