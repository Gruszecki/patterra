## Goal

1. Remove the `cdd` (Centered double decrease) symbol from the library.
2. Replace the existing `tbl` (Through back loop) glyph with a new vector drawing — a curved "leaf/eye" shape from three cubic Bézier paths.

## Why curves need special handling

The renderer registry in `src/lib/symbol-paths.ts` only supports straight line segments today (used by canvas, SVG palette preview, and PDF export — all of which call `pdf.line` / `<line>`). The new `tbl` glyph is three cubic Béziers, so I'll sample each curve into a short polyline (~16 segments per curve = 48 segments total). This keeps the renderer model unchanged and produces visually smooth curves in canvas, SVG, and PDF.

## Changes

### 1. `src/lib/symbol-paths.ts`
- Add a small helper `sampleCubic(p0, p1, p2, p3, steps)` that returns an array of `Segment`s approximating a cubic Bézier in normalized 0–1 coordinates (input coords given in the original 0–100 space and divided by 100).
- Add a `tbl` entry to `SYMBOL_PATHS` built from the three reference paths:
  - Top arc: `M5,30  C30,0  70,0  95,30`
  - Lower-left curve: `M5,30  C5,40  5,80  95,95`
  - Lower-right curve: `M95,30  C95,40  95,80  5,95`
- Each curve sampled with 16 steps for smoothness.

### 2. `src/lib/symbols.ts`
- Mark `tbl` as drawable by adding `draw: "tbl"` to the `tbl` entry inside `SYMBOL_LIBRARY` → `basic` group (so all three renderers pick up the vector path).
- Remove the `cdd` entry from `SYMBOL_LIBRARY` → `decreases` group.

## Renderers — no changes needed

`PatternCanvas.tsx`, `SymbolPalette.tsx`, and `lib/export.ts` already iterate `SYMBOL_PATHS[id]` as line segments. Sampling the curves into segments means they render correctly everywhere automatically (canvas grid, palette swatch preview, PNG export, PDF export).

## Edge cases

- Any saved patterns that reference `cdd` in the symbol layer will simply render as no symbol after the removal (the lookup returns `null`). That matches existing behavior for unknown ids and avoids a migration. If you'd like, I can instead keep `cdd` in `STITCH_SYMBOLS`/lookup as a hidden legacy entry so old patterns keep their glyph — let me know.
- The `tbl` glyph fallback (`"Q"`) stays in place but is unused once `draw: "tbl"` is set; renderers prefer the vector path.

## Summary of file edits

- `src/lib/symbol-paths.ts` — add `sampleCubic` helper + `tbl` entry.
- `src/lib/symbols.ts` — add `draw: "tbl"` to `tbl`; remove `cdd` from the decreases group.