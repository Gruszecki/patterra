export type Tool = "brush" | "eraser" | "fill";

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
