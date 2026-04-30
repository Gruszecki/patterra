## Problem

The current behavior is reversed from what you described:

- The 8 selection handles (corners/edges of the selection box) currently always call `beginSelResize(h.key)` with `adjustOnly=false`, so they always scale — but they don't read `e.shiftKey`. This means **Shift + drag handle still scales the pattern**, which is what you're seeing.
- Adjust-only (bounds-only) mode is currently only reachable by Shift-clicking on the canvas *near* the selection edge (not on a handle). The handles sit on top with `z-30` and intercept the pointer, so in practice Shift + handle never reaches that path.
- The hint text in `i18n.ts` (`selectHint`) currently says "Hold Shift and drag an edge or corner to resize", which is also wrong for the intended design.

## Desired behavior (confirmed)

- Drag any handle (corner/edge) of selection → scale the pattern inside, show scaled ghost preview. (default)
- Hold **Shift**, then drag any handle (corner/edge) → only adjust selection bounds, no scaled ghost, just a dashed outline preview.

## Changes

### 1. `src/components/PatternCanvas.tsx`

- In the handles rendering (around line 1648–1668), change the handle's `onPointerDown` to read the Shift key from the event and pass it to `beginSelResize`:
  ```ts
  onPointerDown={(e) => beginSelResize(h.key, e.shiftKey)(e)}
  ```
  This makes Shift + handle drag = adjust-only, and plain handle drag = scale.

- Remove (or keep dormant) the duplicate "Shift + click near selection edge in canvas area" path at lines ~1195–1223. It's redundant once handles handle Shift correctly, and it's currently unreachable because handles cover the edges anyway. Removing keeps the code simple.

- The preview branch (lines 1554–1617) already does the right thing based on `selResizeRef.current?.adjustOnly`: dashed outline when adjusting, scaled ghost when scaling. No change needed there.

- `endSelResize` (lines 895–915) already branches correctly on `r.adjustOnly` between `onSelectionChange(n)` and `onResizeSelection(n)`. No change needed.

### 2. `src/lib/i18n.ts`

Update `selectHint` in every locale to reflect the new model. Proposed English copy:

> "Drag to select an area · Drag inside to move · Drag a handle to resize · Hold Shift to adjust selection"

Translate equivalently for `es`, `de`, `pl`, and any other locales already containing `selectHint`.

### 3. Stale runtime error

The build snapshot mentions a syntax error at `PatternCanvas.tsx:1768`. Reading the file shows that line is currently valid (`)}` closing the toolbar block). The error is leftover from a previously-broken save and will clear on the next successful build after the changes above are applied. No extra fix needed; if it persists I'll re-investigate.

## Out of scope

No changes to keyboard shortcuts, no changes to `onResizeSelection` / `onSelectionChange` signatures, no changes to the selection toolbar.
