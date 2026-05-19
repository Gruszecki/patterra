## Problem

Today the "Anchor / Repeat / Growth" buttons just tag the current Selection-tool rectangle. That conflates region creation with the Selection tool. The intent is: clicking **Anchor** (or Repeat / Growth) activates a dedicated region tool — same drag-to-define UX as Selection, but it does **not** touch the pixel selection or the chart.

## Goal

Each region type is its own tool. Activating it puts the canvas into a "draw region" mode. The user drags on the canvas to define the region's rectangle. On mouse-up the region is created (or, when editing an existing anchor, updated). The Selection tool and the pixel selection state are not involved at all.

## Changes

### 1. New tool modes (`src/lib/tools.ts`)
- Extend `Tool` with `"region-anchor" | "region-repeat" | "region-growth"`.
- Add helper `isRegionTool(tool)` and a small map `tool → GradingRegionType`.
- These tools are only selectable in grading workspace.

### 2. Sidebar (`src/components/GradingSidebar.tsx`)
- The Anchor / Repeat / Growth buttons no longer call `onAssignRegion` from the current selection. Instead they toggle the corresponding region tool via a new prop `onActivateRegionTool(type)` (and reflect active state from the current `tool`).
- "Update anchor" affordance stays: if `activeAnchorId` is set and the user re-clicks **Anchor**, we keep the same region tool active (next drag replaces the anchor's geometry — see step 4).
- Remove the "select an area first" helper text; replace with "Drag on canvas to define the area".
- Regions list keeps click-to-focus for anchors.

### 3. Canvas (`src/components/PatternCanvas.tsx`)
- Add a "region draft" interaction layer, enabled when `tool` is one of the region tools.
  - Mouse down → start a draft rect at the hovered cell.
  - Mouse move → update draft rect (clamped to grid).
  - Mouse up → call `onRegionDraftCommit({ type, x, y, width, height })`; clear draft.
- Draft is rendered with the same dashed outline + fill tint as the corresponding region type (reusing `REGION_TYPE_STYLE`).
- While a region tool is active:
  - Pixel-selection drag handlers are disabled (do not modify `selection`).
  - Existing region overlays remain visible; anchors stay clickable to re-focus.
  - Cursor switches to crosshair.
- No changes to the actual `selection` state or to brush/eraser/fill behaviour.

### 4. Index wiring (`src/routes/index.tsx`)
- `handleAssignRegion` is replaced (or repurposed) by `handleRegionDraftCommit(type, rect)`:
  - For `anchor`: if `activeAnchorId` is set → update that anchor's geometry; otherwise create a new anchor with default alignment `"center"` and set it active (opens floating menu).
  - For `repeat` / `growth`: create new region from rect.
  - Does **not** read or mutate `gradingHistory.state.selection`.
- `handleSelectAnchor`: stop mirroring the anchor into the pixel selection. Just `setActiveAnchorId(id)` and (optionally) auto-activate the `region-anchor` tool so the next drag resizes that anchor in-place.
- Add `handleActivateRegionTool(type)` that sets `tool` to the matching region tool, and clears `activeAnchorId` when switching to repeat/growth.
- When leaving grading workspace, reset tool back to a normal tool (e.g. `"select"`).

### 5. Visual tweaks
- Reuse existing `REGION_TYPE_STYLE` for draft + committed visuals so the user sees a consistent color per region type while drawing.
- Anchor's floating alignment popover behaviour unchanged.

## Out of scope
- Resize handles on existing region overlays (resizing is done by re-activating the region tool and dragging a new rect over the same anchor while it's active).
- Repeat/Growth resampling.
- Keyboard shortcuts.

## Files touched
- `src/lib/tools.ts`
- `src/components/GradingSidebar.tsx`
- `src/components/PatternCanvas.tsx`
- `src/routes/index.tsx`
