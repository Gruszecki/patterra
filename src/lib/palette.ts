// Cozy yarn palette. Keep colors literal so they can be stored in state,
// rendered inline, and serialized later (export to PNG/PDF).
export const YARN_PALETTE: string[] = [
  "#F4E4D7", // cream
  "#E8B7A6", // dusty rose
  "#D98B6F", // terracotta
  "#A86B4C", // warm caramel
  "#C9D6A8", // sage
  "#8FAE7C", // moss
  "#A7C4D9", // soft sky
  "#6F8FB0", // denim
  "#E8D27A", // butter
  "#B58BC9", // lavender
  "#3E3A36", // charcoal
  "#FAF7F2", // off-white
];

// Reserved "No stitch" value: a cell where no loop exists (shaping, custom
// garment outlines). Stored as a literal hex so unaware code still renders
// something sensible; aware renderers draw it as a hatched cell and skip it.
//
// This hex is a STORAGE TOKEN, not a colour: saved patterns and template
// shapes contain it literally, so it must never be changed. How the cell
// looks is a separate concern — see NO_STITCH_FILL / NO_STITCH_HATCH below.
export const NO_STITCH = "#c9c2b8";
export const isNoStitch = (v: string | null | undefined): boolean =>
  !!v && v.toLowerCase() === NO_STITCH;

// How a "no stitch" cell is drawn: a light, warm paper fill with a faint
// diagonal weave. Deliberately much softer than the storage token above so
// shaping areas read as "nothing here" instead of a heavy grey block.
export const NO_STITCH_FILL = "#efe8dd";
export const NO_STITCH_HATCH = "rgba(150, 131, 110, 0.42)";

// Paint one "no stitch" cell. Used by the chart, the exports and Library
// thumbnails so the same area never looks different in two places.
// Every line stays inside the cell, so no clipping is needed (keeps this
// cheap enough to call for every cell of a large chart).
export function drawNoStitchCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillStyle = NO_STITCH_FILL;
  ctx.fillRect(x, y, w, h);
  if (w < 5 || h < 5) return; // too small for a texture to read
  ctx.strokeStyle = NO_STITCH_HATCH;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w, y);
  if (w >= 12) {
    // Two companion lines so the cell reads as a soft weave rather than
    // one hard slash once the chart is zoomed in.
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w / 2, y);
    ctx.moveTo(x + w / 2, y + h);
    ctx.lineTo(x + w, y + h / 2);
  }
  ctx.stroke();
}
