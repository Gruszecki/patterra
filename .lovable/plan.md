## Goal
Make anchor regions behave like protected layout areas: create/adjust them with a selection-style flow, configure their alignment via a floating menu, and have the resampler keep them at their relative position when target size changes.

## What's there today
- Grading regions are created by selecting cells with the normal selection tool, then clicking "Anchor / Repeat / Growth" in the sidebar. They're stored as `{x, y, width, height, type}` rectangles.
- Resampling is a single nearest-neighbour stretch over the whole grid (`src/lib/grading-resize.ts`). It ignores regions entirely.

## Changes

### 1. Anchor data model (`src/lib/grading.ts`)
- Add `AnchorAlignment = "center" | "center-h" | "center-v" | "left" | "right" | "top" | "bottom"`.
  - `center` = centered on both axes (default)
  - `center-h` / `center-v` = centered on one axis only
  - `left|right|top|bottom` = pinned to that edge
- Extend `GradingRegion` with optional `alignment?: AnchorAlignment` (only meaningful for `type: "anchor"`).

### 2. Anchor creation tool (grading-only)
- Introduce a lightweight "anchor draft" stored in `Index` state: `{x,y,width,height,alignment}` independent of pixel selection so anchors don't mutate the chart.
- In grading mode, add a new tool entry in the sidebar's **Assign region** block: clicking **Anchor** enters an "Anchor tool" mode (only available when the Original size is active). Dragging on the canvas creates an anchor rectangle. Repeat / Growth keep the current selection-based flow for now.
- Existing anchors are click-selectable; selected anchor shows resize handles (reuse the visual language of the selection rect). Drag edges/corners to resize, drag interior to move. Persisted in `gradingRegions`.

### 3. Floating alignment menu
- When an anchor is freshly created or selected, render a small floating popover above the rectangle with 6 alignment buttons (center / center-h / center-v / left / right / top / bottom — icons + tooltips). Selecting updates the anchor's `alignment`. Closes on outside click / Esc / canvas pan.
- Implemented as an absolutely-positioned div inside the canvas wrapper, positioned from the anchor's screen rect.

### 4. Anchor-aware resampling (`src/lib/grading-resize.ts`)
Replace the uniform stretch with a region-aware pipeline:
- Inputs: source grid, source rows/cols, dst rows/cols, list of anchor regions (with alignment).
- Build per-axis index maps:
  - For each anchor on an axis, compute its dst position from alignment:
    - `center` / `center-h`: anchor is centered horizontally → `dstX = floor((dstCols - width)/2)`
    - `left`: `dstX = srcX` (pinned to left, keeps offset from left edge)
    - `right`: `dstX = dstCols - (srcCols - srcX) - width` (pinned to right, keeps offset from right edge)
    - Vertical analogues for `top/bottom/center-v/center`.
  - Anchors keep their **width/height** verbatim (no stretch inside).
  - Gaps between anchors (and outside them) are filled by nearest-neighbour resampling the corresponding source gap so surrounding space expands around the anchors.
- If two anchors overlap on an axis or don't fit in the destination, fall back to clamping (anchors win, gaps may collapse to 0).
- Apply per-axis maps to both `colors` and `symbols`.

### 5. UI hookup
- `GradingSidebar`: keep Anchor button but switch its meaning to "enter anchor tool" instead of "tag current selection". Repeat/Growth unchanged.
- `Regions` list: anchor rows show alignment label and clicking the row re-selects that anchor in canvas + opens the floating menu.
- `PatternCanvas` (grading mode): render anchor regions with drag/resize affordances and emit `onAnchorSelect / onAnchorMutate / onAnchorCreate` callbacks. Other region types stay read-only.
- `index.tsx`: thread the new callbacks; pass anchors to `resampleGrid`; on size apply, use the new pipeline.

## Out of scope (this turn)
- Repeat/Growth resampling rules. They remain decorative; only anchors affect the new resize pipeline.
- Editing anchor alignment via keyboard shortcuts.

## Files touched
- `src/lib/grading.ts` — add `AnchorAlignment`, extend `GradingRegion`.
- `src/lib/grading-resize.ts` — anchor-aware resampler.
- `src/components/PatternCanvas.tsx` — anchor draw/move/resize + selection visuals.
- `src/components/GradingSidebar.tsx` — anchor tool entry + regions list.
- `src/components/AnchorAlignmentPopover.tsx` — new floating menu.
- `src/routes/index.tsx` — state, callbacks, resample call site.
