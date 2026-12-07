# Clearer "duplicated" indicator

Replace the faint opacity pulse with a combination that is easy to spot, while still stopping as soon as the copy is moved.

## What the user will see
- **Marching ants**: the dashed outline of the copy runs around the area continuously (moving dashes), which reads clearly as "floating, ready to move".
- **Soft glow + tint**: a light accent-coloured halo around the copy and a faint wash over it, pulsing gently, so it stands out against any yarn colour.
- **Small "Copy" badge** at the top-left corner of the area with a move icon, hinting it can be dragged.
- All of it disappears the moment the copy is moved; flips/rotations keep it (as today).
- Reduced-motion users get a static thicker outline, glow and badge without animation.

## Technical details
- `src/styles.css`: replace `duplicate-selection-pulse` with a marching-ants animation (repeating-linear-gradient borders with animated background-position) plus a box-shadow glow pulse using the `--primary` token; reduced-motion fallback.
- `src/components/PatternCanvas.tsx`: in the duplicated-selection block, render the animated outline, a tinted overlay (`bg-primary/10`, pointer-events-none) and a small localized badge ("Copy") using existing tokens.
- Add the badge label to the i18n strings (EN/PL/DE/ES/TR).
- Verify with Playwright on desktop and phone: indicator visible after Duplicate / Ctrl+D, gone after moving, no errors.
