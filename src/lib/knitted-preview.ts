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

export interface YarnLighting { shadow: string; highlight: string }

/** A fixed-resolution yarn loop, cached per color; no browser work at import time. */
export function createKnitTile(color: string, lighting: YarnLighting): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = 96;
  tile.height = 144;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;
  ctx.lineCap = "round";
  const strand = (mirror: boolean) => {
    ctx.save();
    if (mirror) { ctx.translate(96, 0); ctx.scale(-1, 1); }
    const path = new Path2D();
    path.moveTo(19, 13);
    path.bezierCurveTo(17, 46, 30, 86, 47, 129);
    ctx.strokeStyle = lighting.shadow;
    ctx.lineWidth = 33;
    ctx.globalAlpha = 0.18;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 29;
    ctx.stroke(path);
    // Cylindrical yarn shading, followed by fine, deliberately restrained ply.
    ctx.globalAlpha = 0.23;
    ctx.strokeStyle = lighting.shadow;
    ctx.lineWidth = 9;
    const shade = new Path2D();
    shade.moveTo(26, 15); shade.bezierCurveTo(25, 47, 38, 88, 53, 125);
    ctx.stroke(shade);
    ctx.strokeStyle = lighting.highlight;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 8;
    const shine = new Path2D();
    shine.moveTo(13, 15); shine.bezierCurveTo(13, 46, 25, 84, 41, 123);
    ctx.stroke(shine);
    for (let i = 0; i < 4; i++) {
      const x = 11 + i * 5;
      ctx.globalAlpha = i % 2 ? 0.13 : 0.19;
      ctx.strokeStyle = i % 2 ? lighting.shadow : lighting.highlight;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, 17);
      ctx.bezierCurveTo(x - 1, 48, x + 12, 88, x + 29, 123);
      ctx.stroke();
    }
    ctx.restore();
  };
  strand(false);
  strand(true);
  return tile;
}