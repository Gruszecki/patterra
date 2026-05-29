# Make repeat regions tile only within added space

## Current behavior

A vertical (or horizontal) repeat region tiles across **every** blank cell in its row/column band, all the way to the canvas edges. So in a 5+5+2+6+5 source resized to 30 rows, the 6‑row pattern bleeds through the top 5 background rows, the 2‑row gap, and the bottom 5 background rows — eating the background.

## Desired behavior

A repeat region only tiles within its **own placed rectangle**. The rectangle absorbs the extra rows/columns added by the resize (this already happens in `placeAxis`), and those extras visually sit **above** the original pattern (vertical) and **to the left** of it (horizontal). Background bands keep their original sizes.

For the example (23 → 30 rows, +7 extra):
- Top 5 bg rows → stay 5 blank rows
- Anchor 5 rows → unchanged
- 2 bg rows → stay 2 blank rows
- 6‑row repeat → becomes 13 rows: top 7 are new tiled rows, bottom 6 match the source pattern exactly
- Bottom 5 bg rows → stay 5 blank rows

## Changes (single file: `src/lib/grading-resize.ts`)

1. **Delete the post‑pass extension block** (`regions.forEach((rg, i) => { if (rg.type !== 'repeat') ... })` — the whole horizontal/vertical extension pass, including the `tryBlockH` / `tryBlockV` whole‑mode handling and the inter‑region wall logic). Repeats no longer reach outside their placed rectangle, so the wall/whole logic isn't needed there.

2. **Keep the existing `baseExtra` allocation in `placeAxis`** — this already grows each repeat's `dstLength` proportionally to its source length, and already respects `whole` mode (floor to multiples of `srcLength`). No change needed.

3. **Bottom/right‑align tiling within the rect** so the *original* `srcLength` rows/cols of the source pattern occupy the **bottom** (vertical repeat) or **right** (horizontal repeat) of the placed rectangle, and the extras appear above/left.

   In the main blit loop, replace:
   ```ts
   const sr = rp.srcStart + (rp.srcLength > 0 ? dr % rp.srcLength : 0);
   const sc = cp.srcStart + (cp.srcLength > 0 ? dc % cp.srcLength : 0);
   ```
   with a per‑region computation that, for repeat regions on each active axis, offsets `dr`/`dc` by `(length - srcLength)` so index 0 of the source lands at `length - srcLength` of the rect:
   ```ts
   const rowOff = (rg is vertical repeat) ? (dr - (rp.length - rp.srcLength)) : dr;
   const sr = rp.srcStart + ((rowOff % srLen) + srLen) % srLen;
   // analogous for columns with horizontal repeat
   ```
   Non‑repeat axes keep the current `dr % srcLength` behavior (effectively a no‑op since `length === srcLength` for them).

4. **Drop the `claimed` mask and the `inOwnRect` carve‑out.** With no post‑pass, no region writes outside its own rect, so the cross‑region occupancy check becomes dead code. The priority‑ordered main blit still prevents overlap between regions whose rects collide.

## What stays the same

- Anchor placement, growth regions, proportional gap distribution.
- Horizontal repeats still tile within their (now possibly widened) rect; they no longer bleed into neighbors' columns or the canvas edges.
- "Only full repeats" mode: handled entirely by the existing `Math.floor(share / srcLength) * srcLength` step in `placeAxis`, so the rect's extra length is always a whole multiple of the source. No special whole‑mode code path is needed in the blit.
- Multiple repeats on the same axis share the extra space proportionally to their source size (already implemented).

## Files touched

- `src/lib/grading-resize.ts` — delete post‑pass block, adjust main blit's source‑index math, drop `claimed`/`inOwnRect`.
