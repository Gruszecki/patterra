# Knitted Preview tab

## What you’ll get
- Add **Preview** beside **Chart** and **Sizing · BETA**, showing your current Chart once as knitted fabric.
- Replace rectangular cells visually with interlocking **V-shaped stitches**, with gentle yarn highlights and shadows inspired by your reference.
- Use the chart’s actual colors and background; preserve its row/column layout and stitch proportions from the gauge settings.
- Keep the preview read-only, with zoom, pan, and fit-to-view controls. Hide drawing tools and Advanced controls while viewing it.
- Returning to Chart or Sizing preserves edits, selected tools, canvas dimensions, and undo history.

## Scope and limitations
- First version previews the main Chart, not generated sizing variations, and has no repeat controls.
- This is a stockinette colorwork visualization, not a knitting-physics simulation: cable, lace, and other stitch symbols do not reshape the fabric.
- Grid lines, symbols, solid/dashed guides, selection outlines, and sizing regions stay out of the fabric preview; they remain unchanged in the editable chart.
- Use the uploaded screenshot as a visual reference only, not as content displayed in the app.

## Technical approach
- Keep the Preview display state separate from the existing Chart/Sizing editing workspace. The current workspace handler enters sizing on a tab change; opening or leaving Preview must not invoke that regeneration path unnecessarily.
- Create a dedicated browser-safe knitted-preview renderer and a focused canvas view. Draw repeated curved yarn strands with subtle directional shading; avoid a DOM element per stitch.
- Render only while Preview is open, cache stitch artwork by color, and redraw on relevant chart changes. Use bounded canvas resolution and visible-area drawing for large charts so previewing does not slow editing.
- Read the main chart’s existing grid and configuration without modifying saved data or requiring backend changes.
- Add localized labels in the existing English, Polish, German, and Spanish translation system, use existing design tokens and controls, and record the preview’s isolated rendering architecture in the project architecture rules.

## Verification
- Test concrete color/background mapping, chart dimensions, and gauge-derived proportions.
- Visually inspect a multicolor chart for recognizable V-shaped stitches, clean fabric edges, and accurate pattern placement.
- Verify zoom, pan, fit, and switching Chart → Preview → Chart and Sizing → Preview → Sizing without losing changes or creating undo steps.
- Check narrow and wide layouts and a large chart for clipping, blank output, or sluggish interaction.