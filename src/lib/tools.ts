export type Tool =
  | "brush"
  | "eraser"
  | "fill"
  | "rectangle"
  | "circle"
  | "select"
  | "text"
  | "ruler"
  | "guideline-solid"
  | "guideline-dashed"
  | "region-anchor"
  | "region-repeat"
  | "region-growth";

export function isShapeTool(tool: Tool): tool is "rectangle" | "circle" {
  return tool === "rectangle" || tool === "circle";
}

export type LineKind = "guideline-solid" | "guideline-dashed";

// Helper: is the active tool one of the two line tools joined under one tile?
export function isLineTool(tool: Tool): tool is LineKind {
  return tool === "guideline-solid" || tool === "guideline-dashed";
}

// Helper: is the active tool any guideline tool?
export function isGuidelineTool(tool: Tool): boolean {
  return tool === "guideline-solid" || tool === "guideline-dashed";
}

// Helper: is the active tool one of the grading region tools?
export function isRegionTool(tool: Tool): boolean {
  return (
    tool === "region-anchor" || tool === "region-repeat" || tool === "region-growth"
  );
}

export function regionTypeFromTool(
  tool: Tool,
): "anchor" | "repeat" | "growth" | null {
  if (tool === "region-anchor") return "anchor";
  if (tool === "region-repeat") return "repeat";
  if (tool === "region-growth") return "growth";
  return null;
}

export function regionToolForType(
  type: "anchor" | "repeat" | "growth",
): Tool {
  if (type === "anchor") return "region-anchor";
  if (type === "repeat") return "region-repeat";
  return "region-growth";
}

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

// Case-insensitive color compare. Treats null as "no color".
function sameColor(a: string | null, b: string | null): boolean {
  if (a == null || b == null) return false;
  return a.toLowerCase() === b.toLowerCase();
}

// Return a copy of `stamp` where any cell equal to `excludeColor` becomes null.
export function maskBackground(
  stamp: (string | null)[][],
  excludeColor: string | null | undefined,
): (string | null)[][] {
  if (!excludeColor) return stamp.map((r) => r.slice());
  return stamp.map((row) => row.map((v) => (sameColor(v, excludeColor) ? null : v)));
}

// Like clearSelection, but cells matching `keepColor` are left untouched.
function clearSelectionExcept(
  grid: (string | null)[][],
  sel: Selection,
  keepColor: string | null | undefined,
): (string | null)[][] {
  if (!keepColor) return clearSelection(grid, sel);
  const n = normalizeSelection(sel);
  const next = grid.map((r) => r.slice());
  for (let r = n.r0; r <= n.r1; r++) {
    if (!next[r]) continue;
    for (let c = n.c0; c <= n.c1; c++) {
      if (c >= next[r].length) continue;
      if (!sameColor(next[r][c], keepColor)) next[r][c] = null;
    }
  }
  return next;
}

export interface SelectionOpts {
  // When set, cells equal to this color are treated as background and
  // excluded from the operation (not lifted/copied/cleared/overwritten).
  excludeColor?: string | null;
}

// Extract a rectangular sub-grid for the clipboard.
export function copySelection(
  grid: (string | null)[][],
  sel: Selection,
  opts?: SelectionOpts,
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
  return opts?.excludeColor ? maskBackground(out, opts.excludeColor) : out;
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

// --- Stamp transforms (pure) ---

export function flipStampHorizontal(stamp: (string | null)[][]): (string | null)[][] {
  return stamp.map((row) => row.slice().reverse());
}

export function flipStampVertical(stamp: (string | null)[][]): (string | null)[][] {
  return stamp
    .slice()
    .reverse()
    .map((row) => row.slice());
}

// Rotate 90° clockwise. Output dimensions are [origCols][origRows].
export function rotateStampCW(stamp: (string | null)[][]): (string | null)[][] {
  const h = stamp.length;
  if (h === 0) return stamp;
  const w = stamp[0].length;
  const out: (string | null)[][] = Array.from({ length: w }, () =>
    Array.from({ length: h }, () => null),
  );
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      out[c][h - 1 - r] = stamp[r][c];
    }
  }
  return out;
}

// Apply a transform to the cells inside `sel`. The transformed sub-grid
// fully replaces the original selection rectangle (including nulls), and
// for rotation may extend the selection (clipped to grid bounds).
export function transformSelection(
  grid: (string | null)[][],
  sel: Selection,
  kind: "flipH" | "flipV" | "rotateCW",
  opts?: SelectionOpts,
): { grid: (string | null)[][]; selection: Selection } {
  const rows = grid.length;
  if (rows === 0) return { grid, selection: sel };
  const cols = grid[0].length;
  const n = normalizeSelection(sel);

  const original = copySelection(grid, n, opts);
  const transformed =
    kind === "flipH"
      ? flipStampHorizontal(original)
      : kind === "flipV"
        ? flipStampVertical(original)
        : rotateStampCW(original);

  // Clear original cells (preserving background cells when excluding bg).
  let next = clearSelectionExcept(grid, n, opts?.excludeColor);
  // When masking bg, don't overwrite destination with null cells.
  const overwrite = !opts?.excludeColor;
  next = pasteStamp(next, transformed, n.r0, n.c0, overwrite);

  const newH = transformed.length;
  const newW = transformed[0]?.length ?? 0;
  const newSel: Selection = {
    r0: n.r0,
    c0: n.c0,
    r1: Math.min(rows - 1, n.r0 + newH - 1),
    c1: Math.min(cols - 1, n.c0 + newW - 1),
  };

  return { grid: next, selection: newSel };
}

// Move the selected cells by (dRow, dCol). The original cells are cleared
// (set to null) and the lifted stamp is pasted at the new location with
// `overwrite = true` so empty cells in the moved region also clear the
// destination. Returns the new grid and the translated (clipped) selection.
export function moveSelection(
  grid: (string | null)[][],
  sel: Selection,
  dRow: number,
  dCol: number,
  opts?: SelectionOpts,
): { grid: (string | null)[][]; selection: Selection } {
  const rows = grid.length;
  if (rows === 0) return { grid, selection: sel };
  const cols = grid[0].length;
  const n = normalizeSelection(sel);
  if (dRow === 0 && dCol === 0) return { grid, selection: n };

  const lifted = copySelection(grid, n, opts);
  let next = clearSelectionExcept(grid, n, opts?.excludeColor);
  const overwrite = !opts?.excludeColor;
  next = pasteStamp(next, lifted, n.r0 + dRow, n.c0 + dCol, overwrite);

  const newSel: Selection = {
    r0: Math.max(0, Math.min(rows - 1, n.r0 + dRow)),
    c0: Math.max(0, Math.min(cols - 1, n.c0 + dCol)),
    r1: Math.max(0, Math.min(rows - 1, n.r1 + dRow)),
    c1: Math.max(0, Math.min(cols - 1, n.c1 + dCol)),
  };
  return { grid: next, selection: newSel };
}

// Nearest-neighbor resample of a 2D stamp to (newW × newH).
export function scaleStamp(
  stamp: (string | null)[][],
  newW: number,
  newH: number,
): (string | null)[][] {
  const h = stamp.length;
  const w = h > 0 ? stamp[0].length : 0;
  if (newW <= 0 || newH <= 0 || w === 0 || h === 0) {
    return Array.from({ length: Math.max(0, newH) }, () =>
      Array.from({ length: Math.max(0, newW) }, () => null),
    );
  }
  const out: (string | null)[][] = Array.from({ length: newH }, () =>
    Array.from({ length: newW }, () => null),
  );
  for (let r = 0; r < newH; r++) {
    const sr = Math.min(h - 1, Math.floor((r * h) / newH));
    for (let c = 0; c < newW; c++) {
      const sc = Math.min(w - 1, Math.floor((c * w) / newW));
      out[r][c] = stamp[sr][sc];
    }
  }
  return out;
}

// Tile a 2D stamp into (newW × newH) by repeating the source cells.
// When the new size is smaller than the source it crops naturally.
export function tileStamp(
  stamp: (string | null)[][],
  newW: number,
  newH: number,
): (string | null)[][] {
  const h = stamp.length;
  const w = h > 0 ? stamp[0].length : 0;
  if (newW <= 0 || newH <= 0 || w === 0 || h === 0) {
    return Array.from({ length: Math.max(0, newH) }, () =>
      Array.from({ length: Math.max(0, newW) }, () => null),
    );
  }
  const out: (string | null)[][] = Array.from({ length: newH }, () =>
    Array.from({ length: newW }, () => null),
  );
  for (let r = 0; r < newH; r++) {
    const sr = r % h;
    for (let c = 0; c < newW; c++) {
      out[r][c] = stamp[sr][c % w];
    }
  }
  return out;
}

// Resize a selection's contents into a new rectangle. Three modes:
//   - "scale":      nearest-neighbor resample of the original cells.
//   - "cropExtend": keep original cells anchored at newSel's top-left;
//                   shrinking crops, growing reveals nulls around them.
//   - "tile":       treat the original selection as a repeatable pattern;
//                   tile across the new rectangle (shrinking crops).
// The original selection rectangle is cleared and the produced stamp is
// pasted into newSel (clipped to grid bounds). Returns new grid + clipped sel.
export function resizeSelection(
  grid: (string | null)[][],
  sel: Selection,
  newSel: Selection,
  mode: "scale" | "cropExtend" | "tile",
  opts?: SelectionOpts,
): { grid: (string | null)[][]; selection: Selection } {
  const rows = grid.length;
  if (rows === 0) return { grid, selection: sel };
  const cols = grid[0].length;
  const oldN = normalizeSelection(sel);
  const newN = normalizeSelection(newSel);
  const newW = newN.c1 - newN.c0 + 1;
  const newH = newN.r1 - newN.r0 + 1;
  if (newW <= 0 || newH <= 0) return { grid, selection: oldN };

  const original = copySelection(grid, oldN, opts);
  const stamp =
    mode === "scale"
      ? scaleStamp(original, newW, newH)
      : mode === "tile"
        ? tileStamp(original, newW, newH)
        : (() => {
            const out: (string | null)[][] = Array.from({ length: newH }, () =>
              Array.from({ length: newW }, () => null),
            );
            const copyH = Math.min(newH, original.length);
            for (let r = 0; r < copyH; r++) {
              const srcRow = original[r];
              const copyW = Math.min(newW, srcRow.length);
              for (let c = 0; c < copyW; c++) out[r][c] = srcRow[c];
            }
            return out;
          })();

  let next = clearSelectionExcept(grid, oldN, opts?.excludeColor);
  const overwrite = !opts?.excludeColor;
  next = pasteStamp(next, stamp, newN.r0, newN.c0, overwrite);

  const clipped: Selection = {
    r0: Math.max(0, Math.min(rows - 1, newN.r0)),
    c0: Math.max(0, Math.min(cols - 1, newN.c0)),
    r1: Math.max(0, Math.min(rows - 1, newN.r1)),
    c1: Math.max(0, Math.min(cols - 1, newN.c1)),
  };
  return { grid: next, selection: clipped };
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
