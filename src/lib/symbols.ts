// Knitting stitch symbols. Each symbol has a stable id, a short label
// (used in palette/legend), and a glyph rendered into each cell.
//
// Glyphs are simple Unicode strings drawn with the canvas 2D text API so
// they scale crisply with cell size. Keep them visually distinct.

export interface StitchSymbol {
  id: string;
  label: string; // short notation e.g. "k", "p"
  name: string; // human name e.g. "Knit"
  glyph: string; // single-char-ish glyph rendered in the cell
}

// The "empty" symbol is a special pseudo-symbol that erases the symbol layer
// instead of painting a glyph. It always renders as a blank cell.
export const EMPTY_SYMBOL_ID = "empty";

export const STITCH_SYMBOLS: StitchSymbol[] = [
  { id: EMPTY_SYMBOL_ID, label: "empty", name: "Empty (erase symbol)", glyph: "" },
  { id: "k", label: "k", name: "Knit", glyph: "·" },
  { id: "p", label: "p", name: "Purl", glyph: "—" },
  { id: "k2tog", label: "k2tog", name: "K2 together", glyph: "/" },
  { id: "ssk", label: "ssk", name: "Slip slip knit", glyph: "\\" },
  { id: "yo", label: "yo", name: "Yarn over", glyph: "○" },
];

export function getSymbol(id: string | null | undefined): StitchSymbol | null {
  if (!id) return null;
  return STITCH_SYMBOLS.find((s) => s.id === id) ?? null;
}

// Pick black or white ink based on background color luminance for legibility.
// Background may be null (use canvas background) or a hex string.
export function readableInk(hex: string | null | undefined, fallback = "#1a1a1a"): string {
  if (!hex) return fallback;
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return fallback;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return fallback;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  // Perceived luminance.
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 150 ? "#1a1a1a" : "#fafafa";
}
