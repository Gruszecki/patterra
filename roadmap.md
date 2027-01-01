# Quick Tour
- [x] Add localized basic-tool tour with animated previews and recording slots.
- [x] Add a visible desktop entry point beside Sizing.
- [x] Verify opening, navigation, playback, and closing.

# Simplified mobile canvas
- [x] Remove Contact, Advanced export settings, Sizing, and Quick Tour from the mobile canvas view.
- [x] Verify the mobile canvas and unchanged desktop controls.

# Mobile joystick toggle
- [x] Add a third screen-edge control and preserve manual visibility during editing.
- [x] Automatically show/hide the joystick when the chart crosses the visible-fit boundary.
- [x] Verify manual toggling, painting, zoom transitions, and joystick panning on a phone-sized view.

# Balanced toolbar
- [x] Group Library and Paste under Pattern, retaining the visible Save button.
- [x] Move Quick Tour from workspace tabs to the desktop top bar; mobile access was later removed to simplify the canvas.
- [x] Verify the toolbar menus and Quick Tour.

# Knitted preview
- [x] Add localized Preview tab and isolated V-stitch canvas with zoom, pan, and fit.
- [x] Verify chart colors, gauge proportions, view switching, and narrow/wide layouts.

# Sweater template updates
- [x] Match the reference raglan shape while preserving existing templates.
- [x] Dock piece controls beside Advanced settings.
- [x] Show the template announcement to returning users who have not seen it.
- [x] Verify shapes, discovery and piece switching on narrow/wide screens.

# Softer preview edges
- [x] Round off outer corners, pull the outline inside the cell grid and end each open stitch in a loop.
- [x] Fade the silhouette and add a blurred fibre halo instead of a hard cut.
- [x] Verify plain charts, sweater templates and phone screens.

# Softer no stitch look
- [x] Replace the heavy gray block with a light warm fill and a faint diagonal weave.
- [x] Carry the same look to the palette swatch, exports and Library thumbnails without changing the stored value.
- [x] Verify a template chart and the palette in the preview.

# Template pictures fit their tiles
- [x] Reframe the sweater and slipover pictures to their drawings on one shared paper tone.
- [x] Show every tile with the whole garment visible, at a comparable scale, and match the dialog banner.
- [x] Verify the Templates tab and the size/gauge dialog in the preview.

# Slipover announcement pop-up
- [x] Rewrite the "New" pop-up in all four languages to announce the Slipover in the Templates tab.
- [x] Show the slipover picture in the pop-up and point the button at the Templates tab.
- [x] Bump the announcement version so returning users see it once more, and verify in the preview.

# Estimated color names
- [x] Name an unnamed color from its hex with a local nearest-match table and show it as the gray suggestion in the color-name boxes.
- [x] Use the same estimate in the PDF legend and the LooseLoop materials list when no name was typed, in the app language.
- [x] Verify the panel in English and Polish and the color legend in an exported PDF.
# Remove new-templates pop-up
- [x] Delete the Templates intro card, its browser-local seen flag and its text in all languages.
- [x] Verify no tab shows the pop-up and the Templates gallery still opens.
- [x] Preview zoom: pinch + edge buttons (mobile), bottom-left pill + Ctrl+scroll (desktop), top bar removed

# Sequential undo
- [x] Replace replay-sensitive stack mutations and unify chart/color history.
- [x] Ignore unchanged gestures and prevent color-picker grouping across other edits.
- [x] Run regression tests and verify step-by-step undo/redo in the editor (35 tests pass; desktop buttons/shortcuts, palette/background edits, and phone touch strokes verified).

# Stable selection controls
- [x] Keep the controls fixed while selections move or are replaced within one Select-tool session.
- [x] Allow dragging beyond the canvas, reset after a tool change, and verify desktop and mobile behavior.

# Duplicate shortcut and menus
- [x] Remove Paste from desktop/mobile menus; right-click menu already has no Paste.
- [x] Verify Ctrl+D duplicates the active selection and preserves movement/undo.

# Rectangle tool
- [x] Add a palette-colored filled rectangle and post-placement fill/outline controls.
- [x] Add movement, resizing, Alt ratio lock and chronological undo.
- [x] Verify desktop and phone drawing, controls, history and draft reload persistence (26 regression tests pass).

# Instant mobile color adding
- [x] Open the native color picker directly from the mobile palette + button and add/select the chosen color without duplicating existing shades.
- [x] Verify color selection, painting and draft read-back, undo/redo, mobile layout and unchanged desktop behavior (14 tests pass; browser-native picker UI still needs a physical-phone check).

# Direct custom mobile color picker
- [x] Replace the browser-owned suggestions screen with a custom color field, hue slider and hex input.
- [x] Verify touch-based custom picking, add/select, dismiss without adding, undo/redo and mobile fit (14 regression tests pass).

# More Settings color adding
- [x] Use the same direct custom picker in the mobile settings palette without requiring Edit mode; leave desktop unchanged.
- [x] Verify adding, selecting and dismissing from More Settings on a phone-sized screen (14 regression tests pass).

# Mobile symbol library window
- [x] Center the mobile library with a fixed title and close control and an independently scrolling list.
- [x] Verify touch scrolling, adding symbols and returning to the settings sheet.

# Desktop color palette
- [x] Replace Edit mode with + picker, double-click to change, hover × to remove.
- [x] Show a "double-click to edit" hint under the swatches.

# Continuous drawing
- [x] Connect skipped brush/eraser cells and retain coalesced pointer samples with efficient row updates.
- [x] Verify fast mouse/touch strokes, release endpoints and one-step undo/redo (37 regression tests pass; desktop and mobile brush/eraser strokes, undo/redo and draft reload verified).

# Mobile drawing response
- [x] Start finger strokes on small movement and remove unnecessary full-chart buffer resets.
- [x] Verify continuous touch strokes, pinch protection and zoom-out after pinch in the phone-sized browser; desktop and phone selection undo/redo passed. Physical-device latency remains unmeasured.

# Grid lines stay steady while drawing
- [x] Move chart grid lines to their own canvas layer so a stroke never re-paints them.
- [x] Verify untouched chart areas keep identical grid darkness on desktop and phone-sized views.

# Multilingual SEO
- [x] Localized addresses (/pl, /de, /es, /tr) for the editor and the chart-maker landing page, with hreflang and sitemap alternates.

# Phone color removal
- [x] Add long-press swatches in the bottom palette and More Settings, with confirmation for unused and used colors.
- [x] Verify taps, holds, scrolling cancellation, confirmation, and undo on a phone-sized screen; desktop controls remain unchanged (gesture/history tests and browser checks passed).

# Phone color editing and persistent More tools
- [x] Keep double-click/double-tap editing alongside long-press removal in both phone palettes.
- [x] Verify More tools remains open after confirming or canceling color removal (phone browser checks and 19 palette/gesture/history tests passed).

# Selection shadow cleanup
- [x] Reproduce leftover color pixels when moving selections and align cell painting/clearing to physical pixels.
- [x] Verify movement, resizing and undo/redo with pixel-exact cleared cells on desktop and phone touch; desktop symbol clearing passed, along with all 81 regression tests.

# Shapes tool
- [x] Group Rectangle and Circle in one Shapes tile on desktop and phone, with a chooser and remembered U shortcut.
- [x] Share shape editing, ellipse rasterization, Alt constraints, and underlying-artwork history (shape and outline regression tests pass).
- [x] Verify shape rules and desktop/phone-touch drawing, editing, cleanup, undo/redo, chooser, U, Rectangle, draft reload, and workspace restrictions; PNG/PDF downloads and Preview passed, as did all 89 tests and the build. Library save/reopen and physical-device checks remain unexercised.

# Joined Lines tile
- [x] Group Line and Dashed under one tile with a chooser arrow and the L shortcut.
- [x] Verify desktop and phone tile behavior.
