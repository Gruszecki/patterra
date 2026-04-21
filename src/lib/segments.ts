// Detect contiguous color segments in a single row.
// A "segment" is a run of adjacent cells sharing the same value (including
// `null`, which represents the canvas background). The result preserves the
// left-to-right order so callers can decide which side to render counts on.

export interface RowSegment {
  value: string | null;
  start: number; // inclusive column index
  end: number; // inclusive column index
  length: number;
}

export function rowSegments(row: (string | null)[] | undefined): RowSegment[] {
  if (!row || row.length === 0) return [];
  const out: RowSegment[] = [];
  let start = 0;
  let current = row[0] ?? null;
  for (let c = 1; c < row.length; c++) {
    const v = row[c] ?? null;
    if (v !== current) {
      out.push({ value: current, start, end: c - 1, length: c - start });
      start = c;
      current = v;
    }
  }
  out.push({ value: current, start, end: row.length - 1, length: row.length - start });
  return out;
}

// Display modes for row segment counts.
// "off"  — counts hidden
// "left" — all rows show counts on the left side of the grid
// "right"— all rows show counts on the right side of the grid
// "alt"  — alternating: bottom row right, next left, … (flippable via toggle)
export type SegmentCountMode = "off" | "left" | "right" | "alt";

// Decide which side a given row should render its counts on.
// `rows` is the total row count so we can anchor "alternating" to the bottom.
// `flip` lets the user invert the alternating start side.
export function sideForRow(
  mode: SegmentCountMode,
  row: number,
  rows: number,
  flip: boolean,
): "left" | "right" | null {
  if (mode === "off") return null;
  if (mode === "left") return "left";
  if (mode === "right") return "right";
  // Alternating: bottom row → right by default, then alternate moving up.
  const fromBottom = rows - 1 - row;
  const baseRight = fromBottom % 2 === 0; // bottom (0) → right
  const isRight = flip ? !baseRight : baseRight;
  return isRight ? "right" : "left";
}
