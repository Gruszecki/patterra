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

// Constrain endpoint relative to start.
// When `snap45` is true, force the segment to the nearest of: pure horizontal,
// pure vertical, or 45° diagonal. Otherwise keep the free endpoint
// (still snapped to a grid intersection by the caller).
export function constrainEndpoint(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  snap45: boolean = false,
): { x: number; y: number } {
  if (!snap45) return { x: x1, y: y1 };
  const dx = x1 - x0;
  const dy = y1 - y0;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  // Snap to whichever of H / V / 45° is closest in angle.
  // Use the larger axis to define the diagonal length when diagonal wins.
  if (adx >= ady * 2.4142) return { x: x1, y: y0 }; // ~closer to horizontal
  if (ady >= adx * 2.4142) return { x: x0, y: y1 }; // ~closer to vertical
  const m = Math.max(adx, ady);
  return { x: x0 + Math.sign(dx || 1) * m, y: y0 + Math.sign(dy || 1) * m };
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
