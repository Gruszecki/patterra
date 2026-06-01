## Goal

Let users hand-tune each generated size in the grading workspace without losing the auto-resampled starting point. Keep the tool surface minimal and the data model simple.

## Scope

### 1. Per-size editing

- When a target size is selected in the grading workspace, the left sidebar shows a reduced toolset: **Brush, Eraser, Ruler, Palette (color + symbol modes)**.
- Hide: Fill, Select, Text, Guideline-solid, Guideline-dashed, CanvasConfigPanel (rows/cols/gauge), BackgroundColorButton, SegmentCountsPanel.
- Region tools stay in the grading right sidebar only — regions belong to the base chart, not per-size.
- Painting writes into the selected size's own color/symbol grids (already stored per size via `gradingHistory.state`).

### 2. Out-of-sync + regenerate flow

- Each size already tracks an `outOfSync` flag and shows a dot indicator (existing).
- Promote the existing revert button into a **Regenerate** action on sizes that have been manually edited OR whose base inputs changed.
- Clicking Regenerate shows a confirm dialog ("This will discard manual edits to size X") then re-runs `buildSizeChart` and resets `outOfSync`.
- Track a new `hasManualEdits: boolean` per size, set true on first paint stroke in that size, cleared on regenerate.

### 3. Remove Growth from UI (keep data)

- Filter `"growth"` out of region-type pickers and the region creation menu.
- Existing growth regions in saved data continue to load and render (read-only); no migration.
- Drop "Growth" from `REGION_TYPE_LABEL` consumers in the UI surface, keep the type in `src/lib/grading.ts`.

## Technical notes

**Files touched:**
- `src/components/ToolsSidebar.tsx` — accept a `workspace` or `toolset` prop; render the reduced palette when in grading. Or introduce a sibling `GradingToolsSidebar.tsx` that reuses subcomponents (YarnPalette, SymbolPalette, tool buttons).
- `src/routes/index.tsx` — pass workspace mode into the left sidebar; gate tool selection so hidden tools can't be activated via keyboard shortcut while in grading.
- `src/lib/grading.ts` — add `hasManualEdits?: boolean` to `GradingSize`.
- `src/components/GradingSidebar.tsx` — relabel/repurpose the existing revert affordance: rename to "Regenerate", swap icon (RefreshCw), add confirm dialog (AlertDialog) when `hasManualEdits` is true.
- Region creation menu (likely in `GradingSidebar.tsx` and/or `RegionFloatingMenu.tsx`) — remove the Growth option from the picker.

**Dirty/flicker safeguards:** the existing `pendingGradingCanvasApplyRef` machinery in `src/routes/index.tsx` already isolates programmatic state pushes from manual edits. Manual paints in a size already flow through the mirror effect that flips `outOfSync`; we add the `hasManualEdits` flip in the same place.

**Keyboard shortcuts:** in grading workspace, intercept B/E/R/(palette) only; ignore F/L/D/T/S so they don't silently switch to a hidden tool.

## Out of scope (for this iteration)

- Overlay/diff-based edit preservation across regenerate.
- Per-size guidelines or text overlays.
- Restoring Growth.
