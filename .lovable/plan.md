# Remove the duplicate badge

The small pink badge with the four-way arrow ("cross") and "+" that sits on the corner of a freshly duplicated area will be removed.

## What stays
- The slowly marching dashed outline around the copy.
- The soft halo around the copy.
- Both still disappear once the copy is moved.

## Technical details
- `src/components/PatternCanvas.tsx`: delete the badge element in the duplicated-selection block and the now-unused `Move` icon import (if unused elsewhere).
- Verify with Playwright (desktop + phone): after Ctrl+D the outline is present, no badge, no page errors.
