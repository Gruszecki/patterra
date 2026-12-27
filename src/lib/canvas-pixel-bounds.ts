// Adjacent cells share a physical-pixel boundary. Painting or clearing the
// same cell must replace every pixel rather than blend fractional edges.
export function canvasPixelBounds(x: number, y: number, width: number, height: number, dpr: number) {
  // Equivalent expressions (x + width vs. nextColumn * width) can land
  // infinitesimally either side of a half pixel. Keep those ties consistent.
  const snap = (value: number) => Math.round(value * dpr + 1e-7);
  const left = snap(x);
  const top = snap(y);
  const right = snap(x + width);
  const bottom = snap(y + height);
  return { x: left / dpr, y: top / dpr, width: (right - left) / dpr, height: (bottom - top) / dpr };
}