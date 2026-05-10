## Goal
When a palette color is edited (via the small color picker in the palette edit mode), every cell on the canvas currently painted with that swatch should update live to the new color.

## Current behavior
- `usePalette.updateColor(index, newHex)` updates only the palette array.
- The canvas grid (`state.colors`) stores literal hex strings per cell. Cells painted with the old hex stay the old hex after a palette edit, so the canvas doesn't reflect the change.
- `selectedColor` also still references the old hex.

## Change
In `src/routes/index.tsx`, wrap `paletteApi` before passing it to `ToolsSidebar` so `updateColor` also remaps the canvas:

1. Read the old hex via `paletteApi.palette[index]`.
2. Normalize the new hex; if invalid or unchanged, no-op.
3. Call `paletteApi.updateColor(index, newHex)` (palette array).
4. Update `state.colors` via `history.setWithoutHistory`: replace every cell equal (case-insensitive) to `oldHex` with `newHex`. Use `setWithoutHistory` so dragging the OS color picker doesn't spam undo history (the picker's `onChange` fires continuously). Symbols, guidelines, selection untouched.
5. If `selectedColor` equals `oldHex`, update it to `newHex`.
6. Background color is independent of the palette — leave `config.backgroundColor` alone.

No changes needed to `YarnPalette`, `usePalette`, or export logic.

## Files
- `src/routes/index.tsx` — wrap `paletteApi.updateColor`, pass wrapped object to `ToolsSidebar`.

## Notes
- Using `setWithoutHistory` matches the existing pattern for in-progress strokes; the final committed state already includes the remap, so undo will jump back to the pre-edit grid+palette together, which is the expected behavior.
- The same hex could appear in two palette slots only briefly during typing in the hex input; `updateColor` already rejects duplicates, so the remap path is safe.