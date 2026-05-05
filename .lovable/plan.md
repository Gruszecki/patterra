## Goal
Make selection-handle modifiers behave as three independent actions and fix the Shift-hint highlight so it stays lit while the modifier is held — including during a drag.

## Current behavior (bugs)
1. **Shift hint dims during drag.** Line 2059 passes `shiftDown={shiftDown && !selResizePreview}`, so the moment a Shift-drag starts, the segment loses its highlight.
2. **Ctrl alone does nothing useful.** In `beginSelResize` the start uses `adjustOnly = !e.shiftKey`. So a Ctrl-only drag is treated as "adjust bounds" and the `tile` flag in `onSelResizeMove` (`!r.adjustOnly && e.ctrlKey`) can never become true unless Shift is also held. The tooltip even says "Shift+Ctrl to tile".
3. **No way to force "adjust only" when Shift is held.** User wants Shift+Ctrl together to fall back to plain bounds adjustment.

## Target behavior on selection-handle drag
| Modifier(s) | Action |
|---|---|
| (none) | Adjust selection bounds (no scaling) |
| Shift | Scale selection contents |
| Ctrl | Tile selection as a repeating pattern |
| Shift + Ctrl | Adjust bounds only (override) |
| Alt on corner | Lock aspect ratio (orthogonal, combines with any of the above) |

## Implementation (`src/components/PatternCanvas.tsx`)

1. **Recompute `adjustOnly` at pointer down (line 1696).** Replace `!e.shiftKey` with `e.shiftKey === e.ctrlKey` — true when neither or both are held, false when exactly one is held.
   ```tsx
   onPointerDown={(e) => beginSelResize(h.key, e.shiftKey === e.ctrlKey)(e)}
   ```
   The existing `tile = !r.adjustOnly && (e.ctrlKey || e.metaKey)` in `onSelResizeMove` (line 904) already produces the right outcome:
   - Shift only → `adjustOnly=false`, `ctrlKey=false` → scale
   - Ctrl only → `adjustOnly=false`, `ctrlKey=true` → tile
   - Shift+Ctrl → `adjustOnly=true` → bounds only
   - No keys → `adjustOnly=true` → bounds only
   No change to `tools.ts` is needed.

2. **Keep Shift highlight on during drag (line 2059).** Drop the `&& !selResizePreview` qualifier:
   ```tsx
   <SelectionHints shiftDown={shiftDown} ctrlDown={ctrlDown} altDown={altDown} />
   ```

3. **Update hint copy** in `SelectionHints` (lines 2117–2120) to reflect Ctrl as standalone repeat:
   - Shift → "Hold Shift while dragging a handle to scale selection contents"
   - Ctrl → "Hold Ctrl while dragging a handle to tile selection as a repeating pattern (hold Shift+Ctrl to just adjust bounds)"
   - Alt unchanged.

4. **Update the handle `title` attribute (line 1686)** to match:
   `"Drag to adjust selection bounds · Shift to scale contents · Ctrl to tile as pattern · Alt on corner to lock aspect ratio"`

## Out of scope
- No changes to `src/lib/tools.ts` (resize/tile semantics already match).
- No changes to keyboard listeners; `shiftDown`/`ctrlDown`/`altDown` already track key state regardless of mouse.
- Other tool hints (text rotation, guideline angle, paste, Space-to-pan) remain untouched.
