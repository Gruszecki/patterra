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

// Custom text symbols are stored in the symbol layer as `custom:<text>` so
// each cell can carry its own up-to-3-character annotation. The palette also
// uses a special selection id `custom` to mean "the custom symbol tile is
// active" — the actual text comes from a separate input.
export const CUSTOM_SYMBOL_ID = "custom";
export const CUSTOM_SYMBOL_PREFIX = "custom:";
export const CUSTOM_SYMBOL_MAX_LEN = 3;

export function isCustomSymbol(id: string | null | undefined): id is string {
  return !!id && id.startsWith(CUSTOM_SYMBOL_PREFIX);
}

export function customSymbolText(id: string | null | undefined): string {
  if (!isCustomSymbol(id)) return "";
  return id.slice(CUSTOM_SYMBOL_PREFIX.length);
}

export function makeCustomSymbol(text: string): string {
  return CUSTOM_SYMBOL_PREFIX + text.slice(0, CUSTOM_SYMBOL_MAX_LEN);
}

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
  if (isCustomSymbol(id)) {
    const text = customSymbolText(id);
    return { id, label: text || "abc", name: "Custom symbol", glyph: text };
  }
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
