# Cut-out V stitches that overlap like real stockinette

## What you'll get
- Each knit stitch is a real photographed V with a transparent background (like your example), not a rectangle crop.
- Stitches overlap: each V is drawn taller than its cell, so its top tucks under the row above, like real fabric. No more visible seams between tiles.
- The gaps between Vs show a soft dark shadow, like the space between real stitches.
- Chart colours still tint each V; light colours stay brighter because the background of the crop no longer darkens them.
- Purl stitches stay as they are.

## How the V images are made
- Cut 4 V shapes from the swatch photo with transparent backgrounds (the image tool removes the background), so stitches don't look identical.
- If you later send your own swatch photo, the same cut-out step replaces them.

## Technical details
- New sprite sheet asset (transparent PNG, 4 Vs side by side) replacing `knit-stitch-sheet.png`; generate via imagegen edit with `transparent_background`, then upload with lovable-assets.
- `createPhotoKnitTile`: fill colour, multiply the greyscale V, then `destination-in` with the V's alpha so the tile keeps transparency.
- `KnittedPreview.tsx`: draw photo tiles centred per cell at about 1.15x width and 1.5x height, shifted upward, rows drawn bottom-to-top so upper rows sit on top; keep the dark gap fill under them.
- Keep visible-area drawing, tile cache and zoom levels. Verify with Playwright at fit, 400% and 1600% on a multicolour chart.
