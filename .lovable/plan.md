# Easier colour palette on desktop

Today, adding, changing or removing a colour on desktop needs an "Edit" mode, a tiny draft circle, the browser's own colour window, and an Add button. The plan removes the Edit mode entirely.

## What you'll see
- **Add:** a dashed **+** circle at the end of the swatches. Clicking it opens the same custom colour picker as on mobile (colour square, hex field, Add). The new colour is added and selected for drawing straight away.
- **Change a colour:** double-click a swatch (or right-click → Change colour). The same picker opens pre-filled with that colour; confirming recolours it. This keeps the existing recolouring of cells and undo.
- **Remove:** hovering a swatch shows a small × in its corner. Clicking it removes the colour (the existing "repaint these stitches?" question still appears when the colour is used).
- **Reset palette** and the "12 / 24" counter move to a small line under the swatches; the Edit/Done button goes away.
- A single click still just selects a colour, so drawing works the same as before.

## Technical details
- `YarnPalette.tsx`: drop `editMode` and the legacy draft row; always render `InstantColorButton` on desktop too (ToolsSidebar passes `instantAddColor`, or make it the default).
- Extend `InstantColorButton` (or a shared `ColorPickerPopover`) with an "edit" mode: initial colour + confirm callback calling `onUpdateColor(index, hex)`, anchored to the swatch; opened by double-click and a context-menu item.
- Hover × uses `group-hover`/focus-visible so it's also keyboard reachable; hidden for No Stitch and when at the minimum palette size.
- All changes go through the existing palette history, so Ctrl+Z undoes one action each.
- New strings (Change colour) in EN/PL/DE/ES/TR. Verify with Playwright at desktop size: add, recolour, remove, undo.
