## Goal

Replace Unicode-glyph decreases (`k2tog`, `ssk`, `k3tog`, `sssk`, `s2kp`) with custom vector drawings rendered in a clean, technical chart style — matching the Knitting Unlimited reference (thin, precise, geometric strokes), not hand-drawn.

## Visual style

- Thin uniform strokes (~1 px at standard cell size, scales with cell)
- Square line caps, sharp corners (no rounded/wobbly look)
- Pure black on light backgrounds (uses existing `readableInk` for contrast)
- Each shape sits centered inside the cell with consistent padding

## Shape specs (matching the reference chart)

```text
 k2tog     ssk      k3tog     sssk      s2kp
   /        \        /|        |\        /|\
  /          \      / |        | \      / | \
                                          |
```

- **k2tog** — single diagonal from top-right to bottom-left
- **ssk** — single diagonal from top-left to bottom-right (mirror)
- **k3tog** — k2tog diagonal + short vertical bar on the right at top
- **sssk** — ssk diagonal + short vertical bar on the left at top
- **s2kp** — central vertical bar with two diagonals splaying from its top down-left and down-right (the "Λ with a stem" shape)

## Technical changes

### 1. New file: `src/lib/symbol-paths.ts`
Single source of truth describing each custom symbol as a list of line segments in a normalized 0–1 box:
```ts
export type Segment = { x1:number; y1:number; x2:number; y2:number };
export const SYMBOL_PATHS: Record<string, Segment[]> = {
  k2tog: [{x1:0.85,y1:0.15,x2:0.15,y2:0.85}],
  ssk:   [{x1:0.15,y1:0.15,x2:0.85,y2:0.85}],
  k3tog: [/* diagonal + right vertical */],
  sssk:  [/* diagonal + left vertical */],
  s2kp:  [/* center vertical + two diagonals from top */],
};
```
Plus two helpers:
- `drawSymbolCanvas(ctx, cx, cy, size, color)` — renders via canvas 2D
- `symbolSvgPaths(id, size)` — returns `<line>` props for inline SVG

### 2. `src/lib/symbols.ts`
Add optional `draw?: string` field to `StitchSymbol`. Set `draw: "k2tog"` etc. on the 5 decrease entries (in both `STITCH_SYMBOLS` and `SYMBOL_LIBRARY`). Leave `glyph` as a harmless fallback char.

### 3. `src/components/PatternCanvas.tsx` (~line 596)
Before the `fillText` call, branch:
```ts
if (sym.draw) { drawSymbolCanvas(ctx, cellCenterX, cellCenterY, cellSize*0.8, ink); continue; }
```

### 4. `src/lib/export.ts` (3 sites: ~174, ~483, ~730/864)
- PNG / transparent PNG exports: same canvas branch as above.
- PDF export: use `pdf.line(x1,y1,x2,y2)` with `pdf.setLineWidth(...)` per segment, derived from `SYMBOL_PATHS`.
- Legend swatch (~864): also render the vector (small SVG-equivalent via `pdf.line`) instead of `pdf.text`.

### 5. `src/components/SymbolPalette.tsx`
Update `GlyphDisplay` to check `symbol.draw`. If set, render an inline `<svg viewBox="0 0 100 100">` with `<line>` elements built from `SYMBOL_PATHS[draw]` (×100). Stroke uses `currentColor`, width scales with the `lg`/`sm` size variant.

## What stays the same
- All other symbols (knit, purl dash, purl dot, yo, sl, tbl, no-stitch, increases, cables, texture, custom text) keep their current Unicode glyphs.
- Symbol ids, labels, names, palette/library structure unchanged → no migration for saved patterns.
