// Knitting stitch symbols. Each symbol has a stable id, a short label
// (used in palette/legend), and a glyph rendered into each cell.
//
// Glyphs are simple Unicode strings drawn with the canvas 2D text API so
// they scale crisply with cell size. Keep them visually distinct.

export interface StitchSymbol {
  id: string;
  label: string; // short notation e.g. "k", "p"
  name: string; // human name e.g. "Knit"
  glyph: string; // single-char-ish glyph rendered in the cell (fallback)
  // When set, the renderer draws a custom vector shape via SYMBOL_PATHS[draw]
  // instead of rendering the glyph text. The glyph stays as a fallback.
  draw?: string;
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
  { id: "p-dot", label: "p", name: "Purl (dot)", glyph: "·" },
  { id: "yo", label: "yo", name: "Yarn over", glyph: "○" },
  { id: "k2tog", label: "k2tog", name: "K2 together", glyph: "⋋", draw: "k2tog" },
  { id: "ssk", label: "ssk", name: "Slip slip knit", glyph: "⋌", draw: "ssk" },
  { id: "cxf", label: "CXF", name: "Cable, hold front (auto-merges adjacent cells)", glyph: "CXF", draw: "cxf" },
  { id: "cxb", label: "CXB", name: "Cable, hold back (auto-merges adjacent cells)", glyph: "CXB", draw: "cxb" },
];

// Extended library of standard knitting chart symbols. Users can add any of
// these to their active palette. Multi-stitch symbols (cables, double
// decreases) are represented by short stitch-notation glyphs (1–3 chars)
// rendered into a single cell — the renderer auto-shrinks the font to fit.
//
// Grouped by category for the picker UI.
export interface SymbolLibraryGroup {
  id: string;
  name: string;
  symbols: StitchSymbol[];
}

export const SYMBOL_LIBRARY: SymbolLibraryGroup[] = [
  {
    id: "basic",
    name: "Basic",
    symbols: [
      { id: "k", label: "k", name: "Knit", glyph: "│" },
      { id: "p", label: "p", name: "Purl (dash)", glyph: "—" },
      { id: "p-dot", label: "p", name: "Purl (dot)", glyph: "·" },
      { id: "sl", label: "sl", name: "Slip stitch", glyph: "V" },
      { id: "yo", label: "yo", name: "Yarn over", glyph: "○" },
      { id: "tbl", label: "tbl", name: "Through back loop", glyph: "Q", draw: "tbl" },
      { id: "no-st", label: "no", name: "No stitch", glyph: "▨" },
    ],
  },
  {
    id: "decreases",
    name: "Decreases",
    symbols: [
      { id: "k2tog", label: "k2tog", name: "K2 together (2→1)", glyph: "⋋", draw: "k2tog" },
      { id: "ssk", label: "ssk", name: "Slip slip knit (2→1)", glyph: "⋌", draw: "ssk" },
      { id: "k3tog", label: "k3tog", name: "K3 together (3→1)", glyph: "⋋|", draw: "k3tog" },
      { id: "sssk", label: "sssk", name: "Slip slip slip knit (3→1)", glyph: "|⋌", draw: "sssk" },
      { id: "s2kp", label: "s2kp", name: "Slip 2, knit, pass over (3→1)", glyph: "⋏", draw: "s2kp" },
    ],
  },
  {
    id: "increases",
    name: "Increases",
    symbols: [
      { id: "m1", label: "m1", name: "Make 1 (1→2)", glyph: "M", draw: "m1" },
      { id: "lli", label: "lli", name: "Left-leaning lifted increase (1→2)", glyph: "lli", draw: "lli" },
      { id: "rli", label: "rli", name: "Right-leaning lifted increase (1→2)", glyph: "rli", draw: "rli" },
      { id: "m1l", label: "m1l", name: "Make 1 left (1→2)", glyph: "ML" },
      { id: "m1r", label: "m1r", name: "Make 1 right (1→2)", glyph: "MR" },
      { id: "kfb", label: "kfb", name: "Knit front & back (1→2)", glyph: "KFB" },
    ],
  },
  {
    id: "cables",
    name: "Cables (multi-stitch)",
    symbols: [
      { id: "cxf", label: "CXF", name: "Cable, hold front (auto-merges adjacent cells)", glyph: "CXF", draw: "cxf" },
      { id: "cxb", label: "CXB", name: "Cable, hold back (auto-merges adjacent cells)", glyph: "CXB", draw: "cxb" },
    ],
  },
  {
    id: "texture",
    name: "Texture",
    symbols: [
      { id: "bobble", label: "MB", name: "Make bobble", glyph: "●", draw: "bobble" },
      { id: "nupp", label: "nupp", name: "Nupp", glyph: "◆" },
    ],
  },
];

export function getSymbol(id: string | null | undefined): StitchSymbol | null {
  if (!id) return null;
  if (isCustomSymbol(id)) {
    const text = customSymbolText(id);
    return { id, label: text || "abc", name: "Custom symbol", glyph: text };
  }
  const fromBase = STITCH_SYMBOLS.find((s) => s.id === id);
  if (fromBase) return fromBase;
  for (const group of SYMBOL_LIBRARY) {
    const hit = group.symbols.find((s) => s.id === id);
    if (hit) return hit;
  }
  return null;
}

// Lookup a single symbol from the extended library by id.
export function getLibrarySymbol(id: string): StitchSymbol | null {
  for (const group of SYMBOL_LIBRARY) {
    const hit = group.symbols.find((s) => s.id === id);
    if (hit) return hit;
  }
  return null;
}

// Canonical ordering of every symbol id in the library, used to keep the
// user's active palette in a stable, predictable order regardless of the
// order in which symbols were added or removed. The special "empty" symbol
// is always first.
export const SYMBOL_LIBRARY_ORDER: string[] = (() => {
  const ids: string[] = [EMPTY_SYMBOL_ID];
  for (const group of SYMBOL_LIBRARY) {
    for (const sym of group.symbols) {
      if (!ids.includes(sym.id)) ids.push(sym.id);
    }
  }
  return ids;
})();

export function symbolLibraryRank(id: string): number {
  const i = SYMBOL_LIBRARY_ORDER.indexOf(id);
  return i === -1 ? Number.MAX_SAFE_INTEGER : i;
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

// ─── Spanning-symbol runs ────────────────────────────────────────────────
// Returns contiguous same-id runs in a row for spanning ids (e.g. cxf/cxb).
// `isSpanning` tells the caller which ids participate; the helper itself
// stays decoupled from symbol-paths to avoid a cycle.
export function findSpanningRuns(
  row: (string | null)[] | undefined,
  isSpanning: (id: string) => boolean,
): Array<{ id: string; c0: number; c1: number }> {
  const runs: Array<{ id: string; c0: number; c1: number }> = [];
  if (!row) return runs;
  let i = 0;
  while (i < row.length) {
    const id = row[i];
    if (id && isSpanning(id)) {
      let j = i + 1;
      while (j < row.length && row[j] === id) j++;
      runs.push({ id, c0: i, c1: j - 1 });
      i = j;
    } else {
      i++;
    }
  }
  return runs;
}
