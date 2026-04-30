## Problem

When you transform a selection with the select tool (rotate, flip, move, resize), the cells get updated in the undoable history but the selection rectangle does not. After undo, cells revert correctly, but the selection box stays at the new (post-transform) position instead of snapping back to where it was before the operation.

Root cause: `selection` lives in its own `useState` in `src/routes/index.tsx`, separate from `useHistory<GridState>`. Only `state.colors`, `state.symbols`, and `state.guidelines` are tracked, so undo/redo never restores the selection rectangle.

## Fix

Make the selection part of the undoable `GridState` so it is captured and restored alongside the grid changes.

### Changes in `src/routes/index.tsx`

1. Extend `GridState` (where `makeState` is defined) with `selection: Selection | null`, defaulting to `null`. `makeState` initializes it to `null`.
2. Remove the standalone `const [selection, setSelection] = useState<Selection | null>(null);`. Replace with:
   - `const selection = state.selection;`
   - A `setSelection` helper that calls `history.setWithoutHistory((prev) => ({ ...prev, selection: next }))` for live drag updates (so dragging the selection rectangle out doesn't spam history).
   - A `commitSelection` helper using `history.commit` for finalized changes (mouse-up at end of a fresh selection drag, or explicit clears).
3. Update the four select-tool operations so they write the new selection inside the same `history.commit` that writes the grid (single undoable step that covers cells + selection):
   - `handleTransformSelection` (rotate / flipH / flipV)
   - `handleMoveSelection`
   - `handleResizeSelection` (scale and crop/extend)
   - Any move-by-arrow-keys handler in the keyboard effect
   Each becomes: `history.commit((prev) => ({ ...prev, colors: c.grid, symbols: s.grid, selection: c.selection }));` and drops the trailing `setSelection(...)`.
4. Selection-drag lifecycle in `PatternCanvas` mouse handlers (via the props it already receives):
   - During an in-progress drag (creating a new rect, or moving/resizing an existing rect), use `setSelection` (no history) so intermediate frames don't pollute undo.
   - On mouseup that ends a "create new selection" gesture, call a new `commitSelection(finalRect)` so creating a selection is itself one undoable step. (Same pattern as `beginStep` for brush strokes.)
5. Tool-switch effect ("Clear selection when switching away from the select tool") and grid-resize reset: clear via `setSelection(null)` (no history) — switching tools should not become an undoable action, matching current behavior.
6. Keyboard `Escape` clearing selection: also `setSelection(null)` without history (matches current "lightweight" feel).
7. `history.reset(...)` calls (load pattern, resize grid) already reset the whole `GridState`; just include `selection: null` in the new state.

### Result

- Rotate / flip / move / resize selection → undo restores both cells and the selection rectangle to their previous positions.
- Redo replays the operation and reapplies the post-transform selection rectangle.
- Creating a brand-new selection is one undoable step; intermediate drag frames are not.
- Switching tools and pressing Escape still clear the selection without consuming undo slots.

### Files touched

- `src/routes/index.tsx` — extend `GridState`, fold `selection` into history, update the 4 selection-mutating handlers and the canvas selection-drag callbacks.

No changes needed to `src/hooks/use-history.ts`, `src/lib/tools.ts`, or `src/components/PatternCanvas.tsx` beyond wiring the existing `onSelectionChange`-style props to the new `setSelection` / `commitSelection` helpers.