export type Tool = "brush" | "eraser" | "fill" | "select";

export interface Selection {
  r0: number;
  c0: number;
  r1: number;
  c1: number;
}

export function normalizeSelection(s: Selection): Selection {
  return {
    r0: Math.min(s.r0, s.r1),
    c0: Math.min(s.c0, s.c1),
    r1: Math.max(s.r0, s.r1),
    c1: Math.max(s.c0, s.c1),
  };
}

export function isCellSelected(sel: Selection | null, r: number, c: number): boolean {
  if (!sel) return false;
  const n = normalizeSelection(sel);
  return r >= n.r0 && r <= n.r1 && c >= n.c0 && c <= n.c1;
}

// Clear all cells inside the selection (set to null).
export function clearSelection(
  grid: (string | null)[][],
  sel: Selection,
): (string | null)[][] {
  const n = normalizeSelection(sel);
  const next = grid.map((r) => r.slice());
  for (let r = n.r0; r <= n.r1; r++) {
    if (!next[r]) continue;
    for (let c = n.c0; c <= n.c1; c++) {
      if (c < next[r].length) next[r][c] = null;
    }
  }
  return next;
}

// Extract a rectangular sub-grid for the clipboard.
export function copySelection(
  grid: (string | null)[][],
  sel: Selection,
): (string | null)[][] {
  const n = normalizeSelection(sel);
  const out: (string | null)[][] = [];
  for (let r = n.r0; r <= n.r1; r++) {
    const row: (string | null)[] = [];
    for (let c = n.c0; c <= n.c1; c++) {
      row.push(grid[r]?.[c] ?? null);
    }
    out.push(row);
  }
  return out;
}

// Stamp a clipboard sub-grid onto the canvas at (anchorRow, anchorCol).
// Cells outside the canvas bounds are clipped (no overflow).
// Empty (null) cells in the stamp are skipped so paste doesn't erase
// existing pixels — change `overwrite` to true to paste nulls too.
export function pasteStamp(
  grid: (string | null)[][],
  stamp: (string | null)[][],
  anchorRow: number,
  anchorCol: number,
  overwrite = false,
): (string | null)[][] {
  const rows = grid.length;
  if (rows === 0 || stamp.length === 0) return grid;
  const cols = grid[0].length;

  const next = grid.map((r) => r.slice());
  for (let dr = 0; dr < stamp.length; dr++) {
    const r = anchorRow + dr;
    if (r < 0 || r >= rows) continue;
    const stampRow = stamp[dr];
    for (let dc = 0; dc < stampRow.length; dc++) {
      const c = anchorCol + dc;
      if (c < 0 || c >= cols) continue;
      const v = stampRow[dc];
      if (!overwrite && v == null) continue;
      next[r][c] = v;
    }
  }
  return next;
}

// 4-directional flood fill. Returns a new grid with the connected region
// of cells matching the target color (at row, col) replaced with `replacement`.
// No-op if target equals replacement.
export function floodFill(
  grid: (string | null)[][],
  row: number,
  col: number,
  replacement: string | null,
): (string | null)[][] {
  const rows = grid.length;
  if (rows === 0) return grid;
  const cols = grid[0].length;
  if (row < 0 || row >= rows || col < 0 || col >= cols) return grid;

  const target = grid[row][col];
  const same = (a: string | null, b: string | null) =>
    (a ?? "").toLowerCase() === (b ?? "").toLowerCase();

  if (same(target, replacement)) return grid;

  const next = grid.map((r) => r.slice());
  const stack: Array<[number, number]> = [[row, col]];

  while (stack.length) {
    const [r, c] = stack.pop()!;
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    if (!same(next[r][c], target)) continue;
    next[r][c] = replacement;
    stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
  }

  return next;
}
