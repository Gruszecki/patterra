# More realistic yarn in the knitted Preview

## What you'll get
- Stitches that look like real wool, not smooth tubes:
  - **Twisted plies**: each half of the V shows 2–3 spiralling strands with diagonal ply grooves.
  - **Soft fuzz (halo)**: fine fibres poking out along the stitch edges.
  - **Depth**: rounder shading, and soft shadows where stitches tuck under the row above, so stitches look interlocked.
  - **Natural variation**: tiny differences in tilt, size and brightness between stitches, so the fabric doesn't look stamped. The pattern stays the same every time you open it.
  - **Fabric gaps**: subtle dark gaps between columns and rows, like real knitted fabric.
- Your chart colours stay accurate: texture only adds light and shadow around the real colour.
- Zoom, pan and fit work as before. More detail shows as you zoom in. When zoomed far out, a simpler version is used so it stays fast.

## Scope
- Still a stockinette colourwork look; cables, lace and other stitch symbols don't reshape the fabric.
- No change to Chart, Sizing, saving, or statistics.

## Technical details
- Extend `createKnitTile` in `src/lib/knitted-preview.ts`: higher-resolution tiles (e.g. 192x288), ply helix strokes clipped to each strand path, a seeded fibre-halo pass, radial core shading, and an under-row occlusion gradient.
- Make a few variants per colour (e.g. 4). Pick each stitch's variant and its small jitter (tilt, scale, brightness) with a deterministic hash of row/col. Keep the existing per-colour cache and add a variant key.
- Pick level of detail from on-screen cell size: low detail below about 10px per cell, full detail above.
- Keep visible-area-only drawing and bounded canvas resolution.
- Tests: the hash gives the same result for the same row/col and stays in range; the colour mapping tests stay the same.
- Verify with Playwright screenshots at fit, 400% and 1600% zoom on desktop and mobile, plus a large chart to check speed.
