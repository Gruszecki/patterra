# Use your 5 photographed V stitches in the Preview

## What you'll get
- Every knit stitch in the Preview uses one of your 5 cut-out Vs (picked per stitch so the fabric doesn't repeat visibly), recoloured to the chart colour.
- Same overlap as now: each V is drawn larger than its cell and tucks under the row above.
- Purl stitches stay as they are.

## Note on size
Your images are small (about 55 x 57 pixels). They will be enlarged smoothly so they look fine at normal zoom, but at very high zoom (above roughly 400%) they will look soft. Larger cut-outs (300 px+) would stay sharp.

## Technical details
- Build one transparent sprite sheet from the 5 uploads: convert to greyscale, normalise brightness (so tinting keeps light colours bright), upscale each with Lanczos onto a 160x200 tile, centred and bottom-aligned, trimmed to its alpha bounds.
- Upload as a new lovable-assets pointer and switch `KnittedPreview.tsx` to it; set `KNIT_VARIANTS` to 5 (purl tile variants keep their own count).
- Keep the 1.15x width / 1.5x height overlap; verify with Playwright at fit, 400% and 1600% on a multicolour chart.
