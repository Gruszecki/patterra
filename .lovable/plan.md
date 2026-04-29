## What you're seeing

The cells are actually painted instantly on click — the apparent delay comes from the **hover highlight overlay** that sits on top of the cell. It uses 100ms CSS transitions on `background-color` and `box-shadow`, so when you click to paint, the tinted overlay fades over the freshly painted cell for a moment, masking the new color underneath.

You want two things:
1. **No delay while painting** — when the brush is actively pressed, the cell color should appear instantly with nothing fading on top.
2. **Slightly more vibrant hover highlight** — when just hovering (not painting), the tint should pop a bit more.

## Changes

All in `src/components/PatternCanvas.tsx`.

### 1. Hide the hover overlay while actively painting

Add `!isPaintingRef.current` to the opacity condition of the hover indicator (~line 1345). When the user is dragging the brush, opacity becomes `0`, so the overlay disappears and the painted cells show through instantly. The glide animation still works fine for normal hovering.

```ts
opacity:
  hoverCell &&
  !pasteMode &&
  !spaceDown &&
  !isPaintingRef.current && // NEW: hide while painting
  tool !== "text" &&
  tool !== "ruler" &&
  !isMovingRef.current &&
  !overSelected
    ? 1
    : 0,
```

Note: `isPaintingRef` is a ref, so we'll read it through a small state mirror (`isPainting` boolean) so React re-renders the overlay when painting starts/stops. Set it to `true` in `onPointerDown` right after `isPaintingRef.current = true`, and back to `false` in the existing pointer-up cleanup at line ~376.

### 2. Make the hover tint more vibrant

In `hoverTintFromColor` (~line 49), boost the alpha values and reduce the white-mix so the tint is closer to the actual yarn color:

```ts
// Mix only 10% toward white (was 25%) → keeps color saturated
const mix = (c: number) => Math.round(c + (255 - c) * 0.1);
// ...
return {
  bg:   `rgba(${r}, ${g}, ${b}, 0.4)`,   // was 0.22
  ring: `rgba(${r}, ${g}, ${b}, 0.8)`,   // was 0.55
};
```

Also bump the eraser tint slightly for consistency (~line 1330):
```ts
{ bg: "rgba(244, 143, 177, 0.4)", ring: "rgba(244, 143, 177, 0.8)" }
```

## Files

- `src/components/PatternCanvas.tsx` — three small edits: add `isPainting` state synced with `isPaintingRef`, add it to the overlay opacity condition, and bump the tint alphas in `hoverTintFromColor` and the eraser branch.
