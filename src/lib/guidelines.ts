// Guideline = a precise visual guide drawn between two grid intersections.
// Coordinates are intersection units: x ∈ [0, cols], y ∈ [0, rows].
export type GuidelineStyle = "solid" | "dashed";

export interface Guideline {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  style: GuidelineStyle;
}

// Snap a free point to the nearest grid intersection.
export function snapToIntersection(
  xCells: number,
  yCells: number,
  cols: number,
  rows: number,
): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(cols, Math.round(xCells))),
    y: Math.max(0, Math.min(rows, Math.round(yCells))),
  };
}

// Constrain endpoint relative to start: prefer pure horizontal, vertical,
// or 45° diagonal when the user is close to one of those axes; otherwise
// keep the free endpoint (still snapped to an intersection by the caller).
export function constrainEndpoint(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): { x: number; y: number } {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  // If one axis dominates strongly → snap straight on that axis.
  if (adx > ady * 3) return { x: x1, y: y0 };
  if (ady > adx * 3) return { x: x0, y: y1 };
  // Near-diagonal → snap to true 45°.
  const m = Math.min(adx, ady);
  return { x: x0 + Math.sign(dx) * m, y: y0 + Math.sign(dy) * m };
}

export function distancePointToSegment(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) {
    const ex = px - x0;
    const ey = py - y0;
    return Math.sqrt(ex * ex + ey * ey);
  }
  let t = ((px - x0) * dx + (py - y0) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x0 + t * dx;
  const cy = y0 + t * dy;
  const ex = px - cx;
  const ey = py - cy;
  return Math.sqrt(ex * ex + ey * ey);
}

export function makeGuidelineId(): string {
  return `g_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
