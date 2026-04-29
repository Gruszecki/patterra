// Custom vector drawings for symbols that have no good Unicode equivalent.
// Each symbol is described as a list of line segments in a normalized 0–1 box
// (origin top-left, x→right, y→down). Helpers render to canvas, SVG, and PDF.

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Padding inside the 0-1 box so strokes never touch the cell border.
const P = 0.18;
const TOP = P;
const BOT = 1 - P;
const LEFT = P;
const RIGHT = 1 - P;
const MID = 0.5;

// Short top vertical bar height for k3tog/sssk
const SHORT_TOP = TOP + (BOT - TOP) * 0.45;

// Sample a cubic Bézier curve into a polyline of `steps` segments.
// Inputs are in raw 0–100 SVG coordinates; output is normalized to 0–1.
function sampleCubic(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  steps = 16,
): Segment[] {
  const segs: Segment[] = [];
  const at = (t: number): [number, number] => {
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    return [x / 100, y / 100];
  };
  let prev = at(0);
  for (let i = 1; i <= steps; i++) {
    const next = at(i / steps);
    segs.push({ x1: prev[0], y1: prev[1], x2: next[0], y2: next[1] });
    prev = next;
  }
  return segs;
}

// k3tog/sssk shape coordinates (from reference SVG, normalized from 100×100)
// Reference k3tog: vertical (50,70)-(50,40), right leg (50,40)-(70,70),
// top diagonal (30,70)-(68,13).
const K3_STEM_X = 0.5;
const K3_STEM_TOP = 0.5;
const K3_STEM_BOT = 1.0;
const K3_LEG_X = 0.8;
const K3_DIAG_X1 = 0.2;
const K3_DIAG_Y1 = 1.0;
const K3_DIAG_X2 = 0.7;
const K3_DIAG_Y2 = 0.15;

export const SYMBOL_PATHS: Record<string, Segment[]> = {
  // k2tog: single diagonal from top-right to bottom-left
  k2tog: [{ x1: RIGHT, y1: TOP, x2: LEFT, y2: BOT }],
  // ssk: mirror — from top-left to bottom-right
  ssk: [{ x1: LEFT, y1: TOP, x2: RIGHT, y2: BOT }],
  // k3tog: central vertical stem with right leg + top diagonal sweeping up-right
  k3tog: [
    { x1: K3_STEM_X, y1: K3_STEM_BOT, x2: K3_STEM_X, y2: K3_STEM_TOP },
    { x1: K3_STEM_X, y1: K3_STEM_TOP, x2: K3_LEG_X, y2: K3_STEM_BOT },
    { x1: K3_DIAG_X1, y1: K3_DIAG_Y1, x2: K3_DIAG_X2, y2: K3_DIAG_Y2 },
  ],
  // sssk: mirror of k3tog
  sssk: [
    { x1: 1 - K3_STEM_X, y1: K3_STEM_BOT, x2: 1 - K3_STEM_X, y2: K3_STEM_TOP },
    { x1: 1 - K3_STEM_X, y1: K3_STEM_TOP, x2: 1 - K3_LEG_X, y2: K3_STEM_BOT },
    { x1: 1 - K3_DIAG_X1, y1: K3_DIAG_Y1, x2: 1 - K3_DIAG_X2, y2: K3_DIAG_Y2 },
  ],
  // s2kp: central vertical bar with two diagonals splaying from its top
  s2kp: [
    { x1: MID, y1: TOP, x2: MID, y2: BOT },
    { x1: MID, y1: TOP, x2: LEFT, y2: BOT },
    { x1: MID, y1: TOP, x2: RIGHT, y2: BOT },
  ],
  // tbl: through back loop — leaf/eye shape from three cubic Bézier curves
  // (sampled to polylines so all renderers stay segment-based).
  tbl: [
    ...sampleCubic([30, 30], [30, 0], [70, 0], [70, 30]),
    ...sampleCubic([30, 30], [30, 45], [40, 60], [80, 95]),
    ...sampleCubic([70, 30], [70, 45], [60, 60], [20, 95]),
  ],
  // m1: make 1 — vertical mirror of tbl (same coords with y → 100 - y).
  m1: [
    ...sampleCubic(flipY([30, 30]), flipY([30, 0]), flipY([70, 0]), flipY([70, 30])),
    ...sampleCubic(flipY([30, 30]), flipY([30, 45]), flipY([40, 60]), flipY([80, 95])),
    ...sampleCubic(flipY([70, 30]), flipY([70, 45]), flipY([60, 60]), flipY([20, 95])),
  ],
  // rli: right-leaning lifted increase — vertical bar with diagonal off its mid
  rli: [
    { x1: 0.2, y1: 0.0, x2: 0.2, y2: 1.0 },
    { x1: 0.2, y1: 0.4, x2: 0.8, y2: 0.0 },
  ],
  // lli: left-leaning lifted increase — horizontal mirror of rli (x → 1 - x)
  lli: [
    { x1: 0.8, y1: 0.0, x2: 0.8, y2: 1.0 },
    { x1: 0.8, y1: 0.4, x2: 0.2, y2: 0.0 },
  ],
};

function flipY(p: [number, number]): [number, number] {
  return [p[0], 100 - p[1]];
}

export function hasCustomDraw(id: string | null | undefined): boolean {
  return !!id && id in SYMBOL_PATHS;
}

// ─── Spanning symbols ─────────────────────────────────────────────────────
// Some symbols (cables) auto-merge across contiguous cells in a row and
// render as a single shape stretched across the run. Their drawers receive
// the run length N and return segments in a [0..N] × [0..1] coordinate box.

// Build a crossing-cable shape across N cells. `side` controls which strand
// passes over (front = left-over-right, back = right-over-left). The over
// strand is drawn as one continuous curve; the under strand has a small gap
// at the crossover (x = N/2) to indicate it passes behind.
function buildCable(n: number, side: "front" | "back"): Segment[] {
  const N = Math.max(1, n);
  const yTop = 0.08;
  const yBot = 0.92;
  const xL = 0.15;
  const xR = N - 0.15;
  const mid = N / 2;
  // Curve handles: pull toward the midpoint to make a smooth S.
  const handleX = Math.min(0.45 * N, 0.6);
  // Crossover gap (in N-units). Smaller for narrow runs so the gap is visible.
  const gap = Math.min(0.18, N * 0.18);

  // Strand A: top-left → bottom-right
  const aP0: [number, number] = [xL, yTop];
  const aP1: [number, number] = [xL + handleX, yTop];
  const aP2: [number, number] = [xR - handleX, yBot];
  const aP3: [number, number] = [xR, yBot];

  // Strand B: top-right → bottom-left
  const bP0: [number, number] = [xR, yTop];
  const bP1: [number, number] = [xR - handleX, yTop];
  const bP2: [number, number] = [xL + handleX, yBot];
  const bP3: [number, number] = [xL, yBot];

  // Sample with cubic bezier in [0..N]×[0..1] space (sampleCubic divides by
  // 100, so we pre-multiply to compensate and rescale back).
  const sampleN = (
    p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number],
    steps: number,
  ): Segment[] => {
    const at = (t: number): [number, number] => {
      const u = 1 - t;
      const x = u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0];
      const y = u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1];
      return [x, y];
    };
    const segs: Segment[] = [];
    let prev = at(0);
    for (let i = 1; i <= steps; i++) {
      const next = at(i / steps);
      segs.push({ x1: prev[0], y1: prev[1], x2: next[0], y2: next[1] });
      prev = next;
    }
    return segs;
  };

  const steps = Math.max(20, Math.round(24 * N));
  const aFull = sampleN(aP0, aP1, aP2, aP3, steps);
  const bFull = sampleN(bP0, bP1, bP2, bP3, steps);

  // Drop segments of the "under" strand that lie within ±gap of x = mid.
  const cutNearMid = (segs: Segment[]): Segment[] =>
    segs.filter((s) => {
      const xc = (s.x1 + s.x2) / 2;
      return Math.abs(xc - mid) > gap;
    });

  if (side === "front") {
    // Left-leaning strand (a) is on top, b passes behind.
    return [...cutNearMid(bFull), ...aFull];
  }
  // back: right-leaning strand (b) is on top, a passes behind.
  return [...cutNearMid(aFull), ...bFull];
}

export const SPANNING_SYMBOL_DRAWERS: Record<string, (n: number) => Segment[]> = {
  cxf: (n) => buildCable(n, "front"),
  cxb: (n) => buildCable(n, "back"),
};

export function isSpanningDraw(id: string | null | undefined): boolean {
  return !!id && id in SPANNING_SYMBOL_DRAWERS;
}

// Draw a spanning symbol into a canvas across a horizontal run of cells.
// `widthPx` is the full run width (n × cellW), `heightPx` is one cellH.
export function drawSpanningSymbol(
  ctx: CanvasRenderingContext2D,
  id: string,
  x0: number,
  y0: number,
  widthPx: number,
  heightPx: number,
  n: number,
  color: string,
): void {
  const drawer = SPANNING_SYMBOL_DRAWERS[id];
  if (!drawer) return;
  const segs = drawer(n);
  const sx = widthPx / n; // px per N-unit
  const sy = heightPx;     // px per 1-unit
  const lw = Math.max(1, Math.min(heightPx, sx) * 0.11);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (const s of segs) {
    ctx.moveTo(x0 + s.x1 * sx, y0 + s.y1 * sy);
    ctx.lineTo(x0 + s.x2 * sx, y0 + s.y2 * sy);
  }
  ctx.stroke();
  ctx.restore();
}

// Returns SVG <line> attributes for a spanning symbol scaled into a
// `widthPx × heightPx` viewBox.
export function spanningSymbolSvgLines(
  id: string,
  widthPx: number,
  heightPx: number,
  n: number,
): Array<{ x1: number; y1: number; x2: number; y2: number }> {
  const drawer = SPANNING_SYMBOL_DRAWERS[id];
  if (!drawer) return [];
  const segs = drawer(n);
  const sx = widthPx / n;
  return segs.map((s) => ({
    x1: s.x1 * sx,
    y1: s.y1 * heightPx,
    x2: s.x2 * sx,
    y2: s.y2 * heightPx,
  }));
}

// Render a custom symbol to a canvas 2D context, centered at (cx, cy)
// inside a square of `size` pixels. Color sets the stroke.
export function drawSymbolById(
  ctx: CanvasRenderingContext2D,
  id: string,
  cx: number,
  cy: number,
  size: number,
  color: string,
): void {
  const segs = SYMBOL_PATHS[id];
  if (!segs) return;
  const x0 = cx - size / 2;
  const y0 = cy - size / 2;
  // Stroke width scales with cell; min 1 for crispness on tiny cells.
  const lw = Math.max(1, size * 0.09);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";
  ctx.beginPath();
  for (const s of segs) {
    ctx.moveTo(x0 + s.x1 * size, y0 + s.y1 * size);
    ctx.lineTo(x0 + s.x2 * size, y0 + s.y2 * size);
  }
  ctx.stroke();
  ctx.restore();
}

// Returns SVG <line> attribute objects sized into a `size`×`size` viewBox.
export function symbolSvgLines(id: string, size: number): Array<{ x1: number; y1: number; x2: number; y2: number }> {
  const segs = SYMBOL_PATHS[id];
  if (!segs) return [];
  return segs.map((s) => ({
    x1: s.x1 * size,
    y1: s.y1 * size,
    x2: s.x2 * size,
    y2: s.y2 * size,
  }));
}
