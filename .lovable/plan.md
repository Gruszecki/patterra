# Selection bar: content follows the finger, then glides to an end

## What changes (phone)
- While the finger is down, the controls move 1:1 with the finger, live, clamped at both ends (no overshoot).
- On release, the controls glide smoothly to the end in the direction of the last finger movement:
  - last motion leftward -> slide to the end (rightmost controls visible)
  - last motion rightward -> slide back to the start
  - a tap or near-zero motion -> snap to whichever end is closer (taps on buttons still work)
- A mostly vertical gesture is ignored so the page/bar is not dragged sideways by accident.
- Desktop and reduced-motion behavior stay as today (reduced motion: instant jump to the end).

## Technical details
- `MovableSelectionBar.tsx`: on touchstart record start x/y and start `scrollLeft`; on touchmove (once horizontal intent is detected) set `scrollLeft = startScroll - dx`, tracking the last few samples for direction; on touchend call the settle with that direction. Keep `touch-pan-y` so native momentum never leaves the bar between ends.
- `selection-scroll.ts`: settle target uses the release direction (with a small threshold), falling back to the nearest end; update `selection-scroll.test.js` (left release -> end, right release -> start, tiny motion -> nearest end).
- Suppress the click if the finger moved more than a few px, so a swipe started on a button doesn't trigger it.
- Verify on a phone viewport with Playwright: mid-drag position follows touch, release animates to the correct end.
