# Smooth "more content" arrows on the phone selection bar

## What you will see
- A small arrow at the left edge (right after the drag handle) and one at the right end of the selection bar's buttons, on phones only.
- An arrow appears only when there are hidden buttons in that direction: at the start, only the right arrow; at the end, only the left arrow; if everything fits, no arrows.
- Arrows fade and slide in/out smoothly (about 200ms), and switch over as the content glides end to end.
- Tapping an arrow glides the buttons to that end, same animation as releasing a swipe.
- The finger-follow drag and end-to-end settle you approved stay exactly as they are.

## Technical details
- `src/components/MovableSelectionBar.tsx`: track `canScrollLeft` / `canScrollRight` from `scrollLeft` vs `scrollWidth - clientWidth` (1px tolerance) on scroll events, the existing ResizeObserver, and after settling.
- Render arrows as absolutely positioned overlays over the scroller edges (with a soft fade-gradient from the bar background token), so they never change layout width and cannot cause scroll-target drift.
- Visibility via opacity + translate transition; `pointer-events-none` and `aria-hidden` when hidden; `motion-reduce:transition-none`.
- Arrow tap calls the existing smooth scroll to 0 or max; desktop unchanged.
- Verify on phone viewport with Playwright: arrow states at start, mid-drag, end, and when content fits.
