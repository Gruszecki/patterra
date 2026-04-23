// Numeric rulers shown around the pattern canvas.
// Numbering convention: stitches (columns) start at 1 on the RIGHT side and
// increase to the left; rows start at 1 at the BOTTOM and increase upwards.

interface ColumnRulerProps {
  cols: number;
  cellW: number;
  // Pixel offset to shift the ruler so its cells align with the canvas.
  // Used to skip over the row-number gutter on the left.
  offsetLeft?: number;
}

interface RowRulerProps {
  rows: number;
  cellH: number;
}

// Pick a step so labels don't visually collide. Always show 1, multiples of
// `step`, and the last column/row.
function pickStep(cellSize: number): number {
  if (cellSize >= 22) return 1;
  if (cellSize >= 14) return 2;
  if (cellSize >= 9) return 5;
  return 10;
}

function shouldShow(index1Based: number, total: number, step: number): boolean {
  if (index1Based === 1 || index1Based === total) return true;
  return index1Based % step === 0;
}

export function ColumnRuler({ cols, cellW, offsetLeft = 0 }: ColumnRulerProps) {
  if (cellW < 6) return null;
  const step = pickStep(cellW);
  const fontPx = Math.max(8, Math.min(11, Math.round(cellW * 0.5)));
  return (
    <div
      className="pointer-events-none flex shrink-0 select-none font-mono text-muted-foreground"
      style={{ paddingLeft: offsetLeft, height: 16, fontSize: fontPx, lineHeight: 1 }}
      aria-hidden
    >
      {Array.from({ length: cols }, (_, c) => {
        // Column index from the right, 1-based.
        const label = cols - c;
        const show = shouldShow(label, cols, step);
        return (
          <div
            key={c}
            className="flex items-end justify-center"
            style={{ width: cellW, height: "100%" }}
          >
            {show ? <span>{label}</span> : null}
          </div>
        );
      })}
    </div>
  );
}

export function RowRuler({ rows, cellH }: RowRulerProps) {
  if (cellH < 6) return null;
  const step = pickStep(cellH);
  const fontPx = Math.max(8, Math.min(11, Math.round(cellH * 0.5)));
  // Width: enough for up to 4-digit row counts.
  const width = Math.max(18, fontPx * 2.4);
  return (
    <div
      className="pointer-events-none flex shrink-0 select-none flex-col font-mono text-muted-foreground"
      style={{ width, fontSize: fontPx, lineHeight: 1 }}
      aria-hidden
    >
      {Array.from({ length: rows }, (_, r) => {
        // Row index from the bottom, 1-based.
        const label = rows - r;
        const show = shouldShow(label, rows, step);
        return (
          <div
            key={r}
            className="flex items-center justify-center"
            style={{ height: cellH, width: "100%" }}
          >
            {show ? <span>{label}</span> : null}
          </div>
        );
      })}
    </div>
  );
}
