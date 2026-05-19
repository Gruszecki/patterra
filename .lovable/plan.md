# Grading tab refinements

## 1. Clear Chart selection when switching to Grading

In `src/routes/index.tsx`, `handleWorkspaceChange` already swaps the active tool (saves the chart tool, sets `"select"` for grading). Extend it so that when entering grading we also clear the chart selection rectangle:

- Inside `enterGrading` (or `handleWorkspaceChange` when `next === "grading"`), call `setSelection(null)` on the main history before switching workspaces.
- This guarantees no marching-ants rectangle is left over when the user returns to Chart later, and no stale `state.selection` is visible during grading.

No other selection logic changes — undo history on the Chart tab keeps the prior selection state.

## 2. Floating menu for all region types + Delete key

### 2a. Generalize the floating popover

Today `AnchorAlignmentPopover` only renders for the active *anchor*. Extend it so any selected region (anchor / repeat / growth) gets a floating menu:

- Rename / repurpose the active-region state from `activeAnchorId` to `activeRegionId` end-to-end (sidebar `onSelectAnchor`, canvas `activeAnchorId`, index state). Selecting works for all region types — `onRegionClick` becomes wired for every region in `PatternCanvas.tsx`, not only anchors.
- Replace the lone `AnchorAlignmentPopover` render block in `PatternCanvas.tsx` (around line 1815) with a small wrapper `RegionFloatingMenu` that always renders a Delete button (Trash icon) and, when the active region is an `anchor`, also renders the existing alignment toolbar inline. Repeat/Growth regions show only the Delete button (compact width).
- The Delete button calls a new prop `onDeleteActiveRegion()` provided by `index.tsx`, which calls `handleRemoveRegion(activeRegionId)` and then clears `activeRegionId`.
- Keep outside-click / Escape close behavior from the existing popover.

### 2b. Delete key

In the grading workspace, when the canvas has focus and a region is selected, pressing `Delete` or `Backspace` removes that region.

- Extend the existing keydown effect in `src/routes/index.tsx` (the block that handles Delete for selection cells, around line 939). Add a branch: if `workspace === "grading"` and `activeRegionId` is set, prevent default and call `handleRemoveRegion(activeRegionId)` + clear `activeRegionId`.
- Make sure this branch runs *before* the chart-selection Delete branch and is skipped when the user is typing in an input/textarea (the existing `isEditable` guard already covers this).

### 2c. Sidebar list interaction

`GradingSidebar` already supports clicking anchor rows to select. Generalize it: clicking any region row sets `activeRegionId`. The sidebar's existing Trash icon stays; it now syncs with the same selected-region state.

## 3. Proportional placement around regions during resize

Today `resampleGrid` in `src/lib/grading-resize.ts` only honors `type === "anchor"` regions; repeat/growth are visual-only. Extend the behavior so *all* region types preserve their pixel size, and the surrounding rows/columns are distributed proportionally to the original gaps — unless an anchor's alignment explicitly pins the region to a side.

### Behavior

For each axis independently:

1. Collect *all* regions (anchor, repeat, growth) as fixed-size segments on that axis (`srcStart`, `length`).
2. Determine alignment per region:
   - Anchor regions use their explicit `alignment` (existing `axisAlignment` helper).
   - Repeat / Growth regions default to a new `"proportional"` mode (no pinning).
3. Update `buildAxisMap` to accept a `"proportional"` align value. When all regions on an axis are proportional (or there are none pinned around a given region), the region's destination start is placed so that the ratio
   `(gap_before / gap_after)` matches the source ratio. Equivalently: distribute the extra rows/cols added (`dstLen - srcLen`) across the gaps in proportion to the original gap lengths.
4. When an anchor with `left`/`right`/`top`/`bottom` pinning is present, it wins for that side (current behavior preserved). Mixed cases: pinned anchors are placed first by their existing rules; remaining regions and gaps split the leftover space proportionally to original sizes.

### Implementation outline

In `src/lib/grading-resize.ts`:

- Extend the `align` union in `buildAxisMap` to `"start" | "end" | "center" | "proportional"`.
- New helper `placeProportional(regions, srcLen, dstLen)` that:
  - Sorts regions by `srcStart`.
  - Computes original gap lengths between regions (and at both ends).
  - For axes with no pinned anchors, scales every gap by `(dstLen - totalRegionLen) / (srcLen - totalRegionLen)` (fallback to even split if denominator is 0).
  - Returns `dstStart` per region.
- For mixed axes, first place pinned anchors (existing `start`/`end`/`center` logic), then place proportional regions into the remaining intervals using the same gap-ratio scaling.
- Feed *all* regions (not just `type === "anchor"`) into `buildAxisMap`.

In `applyGradingSizeById` (`src/routes/index.tsx`), keep passing `gradingRegions` unchanged — the resize lib now handles all types.

### Edge cases

- If total region length on an axis ≥ destination length, clip later regions (current overflow logic still applies).
- If `srcLen === totalRegionLen` (no surrounding cells), nothing to distribute; skip proportional scaling.
- Repeat / Growth tiles still display unchanged; only their grid-resize semantics change.

## Files touched

- `src/routes/index.tsx` — clear chart selection on enter-grading; rename `activeAnchorId` → `activeRegionId`; add Delete-key branch for grading; wire `onDeleteActiveRegion`.
- `src/components/WorkspaceTabs.tsx` — no changes (already re-enabled).
- `src/components/GradingSidebar.tsx` — allow click-to-select on all region rows; rename prop to `activeRegionId`.
- `src/components/PatternCanvas.tsx` — make every region clickable; replace `AnchorAlignmentPopover` render with new `RegionFloatingMenu`.
- `src/components/AnchorAlignmentPopover.tsx` — wrap or extract: build a small `RegionFloatingMenu` that conditionally includes alignment + always includes Delete (kept colocated in this file or split into a new `RegionFloatingMenu.tsx`).
- `src/lib/grading-resize.ts` — add `"proportional"` alignment, include all region types, new placement helper.

No backend / schema changes.
