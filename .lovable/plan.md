## Goal

Ensure every symbol glyph (text glyphs, custom-draw SVGs, and spanning cable SVGs) sits at least 4px away from the border of its palette tile. This keeps the CXF/CXB cables from feeling oversized and gives all symbols consistent breathing room.

## Change

In `src/components/SymbolPalette.tsx`, increase the inner padding of the tile container so glyph content can never touch the tile border.

`tileBase` currently uses `px-1 py-1.5` (4px horizontal, 6px vertical). Bump padding to a minimum of 4px on every side and add a small inner gap between the glyph and its label so neither hugs the edge:

- Change `px-1 py-1.5` → `p-1.5` (6px all sides — already ≥ 4px).
- Wrap the glyph itself in a flex-1 centering container with `p-1` (4px) so even tall SVGs (like the 24×48 cable preview) get clipped/scaled inside a 4px-inset region rather than running to the tile edge horizontally.

Concretely, two adjustments inside `GlyphDisplay`:

1. **Spanning cables (CXF/CXB)** — the SVG is currently 24×48 (lg) / 18×36 (sm). Reduce to fit within the tile minus 8px horizontal margin so it's always ≥ 4px from each side. Use `maxWidth: '100%'` and add `style={{ margin: 4 }}` so the cable shrinks proportionally and never touches the border.
2. **Other glyphs** — already small (≤ 28px) and centered with the tile's padding, but bump the tile's effective inner padding by changing `px-1` → `px-1.5` (6px) to give text glyphs ≥ 4px clearance too.

## Technical detail

In `src/components/SymbolPalette.tsx`:

```tsx
// tileBase: bump horizontal padding from px-1 to px-1.5
const tileBase =
  "group flex h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border bg-card/70 px-1.5 py-1.5 shadow-[var(--shadow-soft)] ... overflow-hidden";

// GlyphDisplay — spanning-symbol branch: cap width and inset by 4px
return (
  <svg
    width={w}
    height={h}
    viewBox={`0 0 2 1`}
    aria-hidden="true"
    style={{ overflow: "visible", margin: 4, maxWidth: "calc(100% - 8px)" }}
  >
    {/* ...lines... */}
  </svg>
);
```

The library popover tile (separate `className` near line 252) already uses `px-1 py-1`; bump it to `px-1.5 py-1.5` for the same 4px-minimum guarantee in the small previews.

No changes to the canvas/grid renderer or export logic — the 4px clearance is purely a palette/library button concern.
