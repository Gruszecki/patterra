// Custom vector drawings for symbols that have no good Unicode equivalent.
// Each symbol is described as a list of line segments in a normalized 0–1 box
// (origin top-left, x→right, y→down). Helpers render to canvas, SVG, and PDF.

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Padding inside the 0-1 box so strokes never touch the cell border.
const P = 0.18;
const TOP = P;
const BOT = 1 - P;
const LEFT = P;
const RIGHT = 1 - P;
const MID = 0.5;

// Short top vertical bar height for k3tog/sssk
const SHORT_TOP = TOP + (BOT - TOP) * 0.45;

export const SYMBOL_PATHS: Record<string, Segment[]> = {
  // k2tog: single diagonal from top-right to bottom-left
  k2tog: [{ x1: RIGHT, y1: TOP, x2: LEFT, y2: BOT }],
  // ssk: mirror — from top-left to bottom-right
  ssk: [{ x1: LEFT, y1: TOP, x2: RIGHT, y2: BOT }],
  // k3tog: k2tog diagonal + short vertical bar on the right at top
  k3tog: [
    { x1: RIGHT, y1: TOP, x2: LEFT, y2: BOT },
    { x1: RIGHT, y1: TOP, x2: RIGHT, y2: SHORT_TOP },
  ],
  // sssk: ssk diagonal + short vertical bar on the left at top
  sssk: [
    { x1: LEFT, y1: TOP, x2: RIGHT, y2: BOT },
    { x1: LEFT, y1: TOP, x2: LEFT, y2: SHORT_TOP },
  ],
  // s2kp: central vertical bar with two diagonals splaying from its top
  s2kp: [
    { x1: MID, y1: TOP, x2: MID, y2: BOT },
    { x1: MID, y1: TOP, x2: LEFT, y2: BOT },
    { x1: MID, y1: TOP, x2: RIGHT, y2: BOT },
  ],
};

export function hasCustomDraw(id: string | null | undefined): boolean {
  return !!id && id in SYMBOL_PATHS;
}

// Render a custom symbol to a canvas 2D context, centered at (cx, cy)
// inside a square of `size` pixels. Color sets the stroke.
export function drawSymbolCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
): void {
  const segs = SYMBOL_PATHS[ctx.canvas.dataset?.symbolId ?? ""];
  // The above lookup is unused — caller provides the id via the next overload.
  void segs;
  // Real implementation lives in `drawSymbolById`.
  void cx;
  void cy;
  void size;
  void color;
}

export function drawSymbolById(
  ctx: CanvasRenderingContext2D,
  id: string,
  cx: number,
  cy: number,
  size: number,
  color: string,
): void {
  const segs = SYMBOL_PATHS[id];
  if (!segs) return;
  const x0 = cx - size / 2;
  const y0 = cy - size / 2;
  // Stroke width scales with cell; min 1 for crispness on tiny cells.
  const lw = Math.max(1, size * 0.09);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";
  ctx.beginPath();
  for (const s of segs) {
    ctx.moveTo(x0 + s.x1 * size, y0 + s.y1 * size);
    ctx.lineTo(x0 + s.x2 * size, y0 + s.y2 * size);
  }
  ctx.stroke();
  ctx.restore();
}

// Returns SVG <line> attribute objects sized into a `size`×`size` viewBox.
export function symbolSvgLines(
  id: string,
  size: number,
): Array<{ x1: number; y1: number; x2: number; y2: number }> {
  const segs = SYMBOL_PATHS[id];
  if (!segs) return [];
  return segs.map((s) => ({
    x1: s.x1 * size,
    y1: s.y1 * size,
    x2: s.x2 * size,
    y2: s.y2 * size,
  }));
}
