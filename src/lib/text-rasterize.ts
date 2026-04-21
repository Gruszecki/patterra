// Rasterize text into a 2D color grid (string|null) at given cell resolution,
// applied with rotation. A cell is filled when >= 50% of its area is covered
// by text pixels in the rendered bitmap.

export type FontPresetId = "sans" | "thin" | "mono";

export interface FontPreset {
  id: FontPresetId;
  label: string;
  family: string;
  weight: number;
  // Multiplier on the rendered pixel-per-cell so all fonts read at similar weight.
  // pixel font is rendered crisp.
  pixelated?: boolean;
}

export const FONT_PRESETS: FontPreset[] = [
  { id: "sans", label: "Sans", family: "ui-sans-serif, system-ui, sans-serif", weight: 600 },
  { id: "thin", label: "Thin", family: "ui-sans-serif, system-ui, sans-serif", weight: 200 },
  { id: "mono", label: "Mono", family: "ui-monospace, 'Courier New', monospace", weight: 700 },
];

export interface TextObject {
  id: string;
  text: string;
  fontId: FontPresetId;
  color: string;
  // Center position in grid-cell coordinates (can be fractional).
  cx: number;
  cy: number;
  // Visual size in grid cells (width x height of unrotated bbox).
  widthCells: number;
  heightCells: number;
  // Rotation in radians.
  rotation: number;
}

export function getFontPreset(id: FontPresetId): FontPreset {
  return FONT_PRESETS.find((f) => f.id === id) ?? FONT_PRESETS[0];
}

// Render text into an offscreen canvas at high-res, return a binary mask
// (true where text ink is) and the bitmap dimensions.
function renderTextMask(
  text: string,
  preset: FontPreset,
  pxPerCellW: number,
  pxPerCellH: number,
  widthCells: number,
  heightCells: number,
): { mask: Uint8Array; w: number; h: number } | null {
  const w = Math.max(1, Math.round(widthCells * pxPerCellW));
  const h = Math.max(1, Math.round(heightCells * pxPerCellH));
  if (w === 0 || h === 0) return null;

  const canvas =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(w, h)
      : (() => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          return c;
        })();
  const ctx = (canvas as HTMLCanvasElement | OffscreenCanvas).getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx) return null;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Fit font size to bounding box: pick size where text width fits in w
  // and ascent/descent fits in h.
  let fontSize = h * 0.9;
  ctx.font = `${preset.weight} ${fontSize}px ${preset.family}`;
  const measured = ctx.measureText(text || " ");
  const tw = Math.max(1, measured.width);
  const ratio = Math.min(w / tw, 1);
  fontSize = Math.max(4, Math.floor(fontSize * ratio));
  ctx.font = `${preset.weight} ${fontSize}px ${preset.family}`;
  if (preset.pixelated) {
    // No smoothing — crisp blocks.
    (ctx as CanvasRenderingContext2D).imageSmoothingEnabled = false;
  }

  ctx.fillText(text || " ", w / 2, h / 2);

  const data = ctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    // Use alpha channel as ink coverage.
    mask[i] = data[i * 4 + 3] > 64 ? 1 : 0;
  }
  return { mask, w, h };
}

// Rasterize a text object onto a grid stamp aligned to the bounding box of
// the rotated text. Returns the stamp and its top-left anchor in grid cells.
// A cell is filled if >= 50% of its area is covered by text ink (after rotation).
export function rasterizeText(
  obj: TextObject,
  gridRows: number,
  gridCols: number,
  cellAspect: number = 1,
): { stamp: (string | null)[][]; anchorRow: number; anchorCol: number } | null {
  const preset = getFontPreset(obj.fontId);
  // Render unrotated mask at supersample resolution, scaled to visual cell
  // aspect so the rasterized text matches what's shown in the overlay
  // (knit cells are typically taller than wide).
  const SUPER_W = 4;
  const SUPER_H = SUPER_W / cellAspect;
  const rendered = renderTextMask(
    obj.text,
    preset,
    SUPER_W,
    SUPER_H,
    obj.widthCells,
    obj.heightCells,
  );
  if (!rendered) return null;
  const { mask, w, h } = rendered;

  // Compute rotated bounding box in world (cell) units.
  const cos = Math.cos(obj.rotation);
  const sin = Math.sin(obj.rotation);
  const halfW = obj.widthCells / 2;
  const halfH = obj.heightCells / 2;
  const corners = [
    [-halfW, -halfH],
    [halfW, -halfH],
    [halfW, halfH],
    [-halfW, halfH],
  ].map(([x, y]) => [x * cos - y * sin + obj.cx, x * sin + y * cos + obj.cy]);
  const xs = corners.map((p) => p[0]);
  const ys = corners.map((p) => p[1]);
  const minX = Math.floor(Math.min(...xs));
  const minY = Math.floor(Math.min(...ys));
  const maxX = Math.ceil(Math.max(...xs));
  const maxY = Math.ceil(Math.max(...ys));

  const stampW = maxX - minX;
  const stampH = maxY - minY;
  if (stampW <= 0 || stampH <= 0) return null;

  // For each cell in stamp bbox, sample SUPER*SUPER points; map back to mask.
  const stamp: (string | null)[][] = Array.from({ length: stampH }, () =>
    Array.from({ length: stampW }, () => null),
  );
  const cosI = Math.cos(-obj.rotation);
  const sinI = Math.sin(-obj.rotation);
  const samplesPerSide = SUPER_W;
  const threshold = 0.5; // >= 50% coverage
  const minSamplesFilled = Math.ceil(samplesPerSide * samplesPerSide * threshold);

  for (let cy = 0; cy < stampH; cy++) {
    for (let cx = 0; cx < stampW; cx++) {
      const worldXBase = minX + cx;
      const worldYBase = minY + cy;
      let filled = 0;
      for (let sy = 0; sy < samplesPerSide; sy++) {
        for (let sx = 0; sx < samplesPerSide; sx++) {
          const wx = worldXBase + (sx + 0.5) / samplesPerSide;
          const wy = worldYBase + (sy + 0.5) / samplesPerSide;
          // Inverse-rotate around center to local coords.
          const lx = (wx - obj.cx) * cosI - (wy - obj.cy) * sinI + halfW;
          const ly = (wx - obj.cx) * sinI + (wy - obj.cy) * cosI + halfH;
          if (lx < 0 || ly < 0 || lx >= obj.widthCells || ly >= obj.heightCells) continue;
          const px = Math.floor((lx / obj.widthCells) * w);
          const py = Math.floor((ly / obj.heightCells) * h);
          if (px < 0 || py < 0 || px >= w || py >= h) continue;
          if (mask[py * w + px]) filled++;
        }
      }
      if (filled >= minSamplesFilled) stamp[cy][cx] = obj.color;
    }
  }

  // Clip stamp to grid bounds — pasteStamp will further clip but we trim
  // empty borders so undo step is minimal.
  // Find non-empty bounding box.
  let r0 = stampH;
  let r1 = -1;
  let c0 = stampW;
  let c1 = -1;
  for (let r = 0; r < stampH; r++) {
    for (let c = 0; c < stampW; c++) {
      if (stamp[r][c] != null) {
        if (r < r0) r0 = r;
        if (r > r1) r1 = r;
        if (c < c0) c0 = c;
        if (c > c1) c1 = c;
      }
    }
  }
  if (r1 < 0) return null;
  const trimmed: (string | null)[][] = [];
  for (let r = r0; r <= r1; r++) {
    trimmed.push(stamp[r].slice(c0, c1 + 1));
  }

  void gridRows;
  void gridCols;
  return { stamp: trimmed, anchorRow: minY + r0, anchorCol: minX + c0 };
}
