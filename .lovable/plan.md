## Goal

In the exported PDF legend, render each color entry and each symbol entry on its own row (one per line), and wrap long labels/descriptions onto multiple lines when they exceed the available width.

## Changes (all in `src/lib/export.ts`, legend section ~lines 970–1100)

### Colors list
- Switch from multi-column grid (`perRow = floor((pageW - margin*2) / colW)`) to a single column: `perRow = 1`, `colW = pageW - margin*2`.
- Use `pdf.splitTextToSize(name || hex.toUpperCase(), textMaxW)` for the label so long color names wrap.
- Row height becomes `max(swatchSize, lines.length * lineH) + spacing`.
- Update the page-break check and the trailing `y += …` increment to use the actual cumulative row heights (track a `cursorY` instead of the current `Math.ceil(count/perRow) * (sw+4)` formula).

### Symbols list
- Remove the `hasAnyDesc` branching — always use `perRow = 1`, `colW = pageW - margin*2`.
- Keep the existing `splitTextToSize` wrapping (already there) so long descriptions wrap.
- Keep existing per-row page-break logic; with `perRow = 1`, the `col === perRow - 1` advance simplifies to always advancing `cursorY` after each entry.

## Out of scope
- No changes to which colors/symbols are included, to the swatch/glyph rendering, or to ordering.
- No changes outside `src/lib/export.ts`.
