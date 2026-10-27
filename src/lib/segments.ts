import { isNoStitch } from "./palette";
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

// `background` (canvas background color) is treated the same as empty cells,
// so pasted background-colored cells don't split segments from empty ones.
export function rowSegments(
  row: (string | null)[] | undefined,
  background?: string | null,
): RowSegment[] {
  if (!row || row.length === 0) return [];
  const bg = (background || "#ffffff").toLowerCase();
  // Strip "No stitch" cells at the edges; they are not knitted.
  let a = 0, b = row.length;
  while (a < b && isNoStitch(row[a])) a++;
  while (b > a && isNoStitch(row[b - 1])) b--;
  row = row.map((v) => (v == null || v.toLowerCase() === bg ? null : v));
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
// "off"    — counts hidden
// "single" — every row shows counts on the same side (left or right)
// "alt"    — sides alternate per row, anchored to the bottom row
export type SegmentCountMode = "off" | "single" | "alt";

// Which side any non-alt row anchors from. For "alt" this is the side of the
// bottom row; rows above it then flip every step.
export type SegmentSide = "left" | "right";

// Decide which side a given row should render its counts on.
// `rows` is the total row count so we can anchor "alternating" to the bottom.
export function sideForRow(
  mode: SegmentCountMode,
  side: SegmentSide,
  row: number,
  rows: number,
): SegmentSide | null {
  if (mode === "off") return null;
  if (mode === "single") return side;
  // Alternating: the bottom row uses `side`, then rows above flip each step.
  const fromBottom = rows - 1 - row;
  const sameAsBottom = fromBottom % 2 === 0;
  if (sameAsBottom) return side;
  return side === "right" ? "left" : "right";
}
