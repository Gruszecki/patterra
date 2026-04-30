# Fix: remove scaled "ghost pattern" while adjusting selection

## Problem
When the user holds Shift (or drags a selection handle) to adjust the selection rectangle, a ghost preview of the underlying pattern is rendered scaled to the new rectangle size. This visually suggests the contents are being scaled — but the operation only changes the selection bounds (no scaling, per previous fix to `endSelResize`).

## Cause
In `src/components/PatternCanvas.tsx` (around lines 1547–1596), the live preview computes `scaleStamp(original, newW, newH)` and renders a grid of colored cells inside the new rectangle. This is leftover from when adjusting handles actually scaled the cells.

## Change
In `src/components/PatternCanvas.tsx`, replace the scaled-stamp ghost block (lines 1547–1596) with just a dashed-border rectangle showing the new selection bounds — no inner cell rendering. The original cells stay in place visually because they're already painted by the canvas layer underneath.

Resulting preview (while resizing):
- Dashed primary-colored border at the new `p.r0/c0 → p.r1/c1` rectangle
- No scaled color fill inside

The 8 resize handles, `beginSelResize` / `onSelResizeMove` / `endSelResize` logic, and Shift-drag detection remain unchanged.

## Files
- `src/components/PatternCanvas.tsx` — simplify the `selResizePreview` JSX block (lines ~1547–1596) to render only the dashed outline.
