export interface StrokeCell { r: number; c: number }

/** Movement, not crossing a whole stitch, distinguishes drawing from a pinch start. */
export function touchStrokeStarted(from: { x: number; y: number }, to: { x: number; y: number }): boolean {
  return Math.hypot(to.x - from.x, to.y - from.y) >= 4;
}

/** Connect sampled cells with an eight-connected, one-cell-wide grid line. */
export function strokeCells(from: StrokeCell | null, to: StrokeCell): StrokeCell[] {
  if (!from) return [to];
  const cells: StrokeCell[] = [];
  let r = from.r;
  let c = from.c;
  const dx = Math.abs(to.c - c);
  const dy = -Math.abs(to.r - r);
  const sx = c < to.c ? 1 : -1;
  const sy = r < to.r ? 1 : -1;
  let error = dx + dy;
  while (r !== to.r || c !== to.c) {
    const twice = 2 * error;
    if (twice >= dy) { error += dy; c += sx; }
    if (twice <= dx) { error += dx; r += sy; }
    cells.push({ r, c });
  }
  return cells;
}

/** Copy only changed rows, once per pointer sample batch. */
export function paintStroke(layer: (string | null)[][], cells: StrokeCell[], value: string | null): (string | null)[][] {
  let next = layer;
  const copied = new Set<number>();
  for (const { r, c } of cells) {
    const row = next[r];
    if (!row || c < 0 || c >= row.length || row[c] === value) continue;
    if (next === layer) next = layer.slice();
    if (!copied.has(r)) { next[r] = row.slice(); copied.add(r); }
    const target = next[r];
    if (target) target[c] = value;
  }
  return next;
}