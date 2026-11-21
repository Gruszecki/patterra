# Preview zoom like Chart

## Phone
- Remove the zoom buttons and % from Preview's top bar.
- Add the same slim half-round **+** / **−** tabs flush on the right screen edge, same look and position as on Chart.
- Two-finger pinch zooms around the point between the fingers; one finger still drags the preview.

## Desktop
- Remove the zoom buttons from Preview's top bar (the size label stays).
- Add the same bottom-left zoom pill as Chart (−, %, +, fit).
- Zoom only with Ctrl/⌘ + scroll, anchored at the cursor; plain scroll no longer zooms (matches Chart).

## Unchanged
- Preview still never touches chart editing, history or tools; no Preview interactions are tracked.

## Technical details
- All changes in `src/components/KnittedPreview.tsx`: native non-passive wheel listener (ctrl/meta only, zoom toward cursor by adjusting view x/y), pointer map for two-pointer pinch with midpoint anchoring, mobile edge tabs and desktop pill copied from `PatternCanvas.tsx` classes. Zoom limits stay 0.25–16.
- Verify with Playwright at 424x749 (pinch via touch events, edge tabs) and desktop (pill, Ctrl+wheel).
