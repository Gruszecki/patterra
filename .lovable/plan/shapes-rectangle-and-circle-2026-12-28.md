# Shapes: Rectangle and Circle

## Tool tile
- Replace the Rectangle tile with one tile labeled **Shapes**, keeping the existing tool count and position.
- Show the last selected shape’s icon and a small corner triangle indicating additional tools.
- Clicking or tapping Shapes opens a compact chooser with **Rectangle** and **Circle**, showing the current choice. Choosing one activates it and closes the chooser.
- Start with Rectangle selected. Remember the chosen shape while using other tools in the current editing session.
- **U** activates the last chosen shape directly, without opening the chooser or cycling shapes.
- Apply the same grouped tool to desktop and phone layouts. Keep the desktop tiles square and the phone control compact but visibly labeled Shapes; keep the chooser inside the screen.

## Circle editing
- Drag to create a filled circle or oval using the selected palette color.
- Hold **Alt** while drawing to constrain it to a circle; free dragging allows an oval.
- Reuse Rectangle’s controls: **Filled**, **Outline**, **Remove**, and **Finish**, with shape-appropriate icons and labels.
- Drag the placed shape to move it; use its eight handles to resize. Alt preserves its existing proportions during resizing.
- Draw the result as chart cells, including a continuous, one-cell outline. Very small or narrow shapes must still paint usable cells.
- Account for the chart’s rectangular cells when constraining a visible circle. Grid rounding may produce a small deviation at tiny sizes.
- Keep the interactive Alt hint and position the editing controls away from the shape, as with Rectangle.

## Preserve existing behavior
- Moving, shrinking, removing, or switching Filled/Outline restores the underlying artwork rather than leaving shadows or erasing it.
- Each committed drawing or editing action remains one undo step; redo restores its shape and underlying layer.
- Switching to the other shape finishes the current shape without changing its painted cells. Opening or dismissing the chooser alone does not edit the chart or add undo steps.
- Shapes remain color-only and unavailable in Sizing, matching Rectangle’s restrictions. Hide their editing controls under Preview and Templates.
- Keep existing Rectangle behavior and previously saved chart artwork intact. Circle cells use the normal saving, export, and Preview paths; no new saved-shape format is needed.
- Translate Shapes, Circle, and related controls into all five app languages; English uses American spelling.

## Technical details
- Generalize the browser-safe rectangle geometry and active editing state to support a shape kind, while retaining the existing Rectangle geometry behavior.
- Implement ellipse cell coverage and outline extraction in a pure helper; use the same painted-cell result for the live draft and committed chart so they agree.
- Reuse the shared move/resize geometry, underlying-layer history model, and overlay controls rather than introducing a separate circle editing flow.
- Own the last chosen shape in the editor and pass it to both tool layouts. Use the existing menu primitives for a shared Shapes chooser with keyboard access, selected-state indication, and Escape dismissal.
- Extend tool typing, color-only checks, overlay visibility, Alt hints, and U dispatch consistently for both shapes. Keep chart-edit shortcuts inactive while another tab covers Chart or a text field is being edited.
- Feed Circle selection into the existing tool-selection analytics path; do not introduce tracking for every pointer movement.
- No database migration or new dependency is planned.

## Verification
- Add tests for filled and outline ellipses, circles constrained with rectangular cells, tiny shapes, chart boundaries, free and Alt resizing, and underlying-artwork restoration.
- Test creation, movement, resizing, fill changes, removal, undo, and redo for both shapes.
- Check desktop and phone interactions: exactly one Shapes tile, visible label and indicator, chooser placement, changing icon, last-choice retention, and U activation without opening the chooser.
- Check symbol mode, Sizing, Preview, Templates, and text-entry shortcut guards.
- Compare cleared cells after moving and shrinking for color shadows; check that grid lines stay unchanged.
- Verify saving/reopening and exports retain the painted Circle cells, and that Preview displays them.
- Run the project’s regression tests and check the latest build result before completion.
