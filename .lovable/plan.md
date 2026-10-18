# Purl (left) stitches in the knitted Preview

## What you'll get
- Cells marked with the **Purl (dot)** symbol `·` show up in Preview as purl bumps, not V stitches: a short horizontal bar of yarn, curved like a little arch, in the cell's colour (or the background colour if the cell is empty).
- Nothing else changes: the circle (yarn over), the dash purl, cables and every other symbol still show as normal V stitches.
- Purl bumps get the same yarn look as the V stitches (shading, twist, fuzz, small random variation) and also a simpler version when you zoom out, so Preview stays fast.
- Your chart and saved files stay the same. Preview only reads the symbols.

## Technical details
- Pass `mainHistory.state.symbols` into `KnittedPreview` as a new `symbols` prop.
- In `src/lib/knitted-preview.ts`, add `knitStitchKind(symbols, r, c)` that returns `"purl"` only for id `p-dot`, otherwise `"knit"`. Add `createPurlTile(color, lighting, variant, detailed)`, which draws a horizontal arched bump with the same lighting approach. Include the stitch kind in the tile cache key.
- In the draw loop, choose the tile by kind. Purl tiles are drawn inside the cell's own height, with a little extra width, so neighbouring bumps blend together like real reverse stockinette.
- Tests in `knitted-preview.test.js`: `p-dot` gives purl; `yo`, `p`, null and `custom:·` give knit.
- Verify with Playwright: a chart with a row of dot symbols shows bumps in Preview, and Chart and undo stay unchanged.
