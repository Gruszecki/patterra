# Yarn-Ball Menu

A round, yarn-textured sphere that opens in an overlay when the user clicks a button in the top bar. Menu items are pinned to the surface of the sphere; the sphere rotates so the cursor (or finger drag) "rolls" the yarn ball, bringing items to the front. Click an item to run its action.

## Scope

### What moves into the sphere
- Language switcher
- Light/dark theme toggle
- Patterns (open patterns dialog)
- Import (Stitch Fiddle)
- Export
- Save pattern
- Sign in / Sign out / account
- About link, GitHub link, Feedback (mailto or external)

### What stays in the TopBar
Frequent, hands-on actions:
- Logo + project name
- Undo / Redo
- Paste / Cancel paste
- New round button: yarn-ball menu trigger (replaces the cluster on the right)

The TopBar becomes much shorter — logo on the left, a small group (Undo, Redo, Paste) in the middle-right, and the yarn-ball button on the far right.

## Visual & interaction

- Trigger: a circular button in the TopBar showing a small yarn-ball icon with the same striped CSS used on the full sphere.
- On click: a centered overlay (Radix Dialog, no header chrome, click-outside to close) fades in with a soft backdrop blur. Inside: a ~420px sphere.
- Sphere look (CSS only):
  - Radial gradient for the lit base.
  - A `conic-gradient` band rotated and tiled to suggest wound yarn fibers.
  - Soft inner shadow for depth, drop shadow under the ball.
  - Color follows theme tokens (warm cream in light mode, deep mauve in dark).
- Items: each menu entry is a small "tag" pinned to the sphere using 3D transforms. Items are spread on a Fibonacci-like distribution so they don't overlap. Each tag counter-rotates so its label always faces the camera.
- Front-most item is highlighted (slightly larger, primary color, subtle glow). Clicking it triggers the action.
- Idle: gentle auto-rotation (a slow drift) until the user interacts.
- Desktop: cursor position relative to the sphere center drives rotation velocity (cursor right → ball rotates so its right side comes forward; same for vertical).
- Touch / pen / mouse-drag: pointer-down-and-drag rotates the ball directly (1:1).
- Reduced motion (`prefers-reduced-motion: reduce`): sphere is static; items render as a flat grid of buttons inside the same dialog. No auto-rotate, no follow.
- Keyboard: Tab cycles items; the focused item auto-rotates to the front; Enter activates.

## UX details

- Closing rules: clicking an item that opens another dialog (Patterns, Import, Export, Auth) closes the sphere first. Toggle-style items (theme, language) keep the sphere open so the user can compare.
- Accessibility: dialog has a visually-hidden title "Menu", each item is a real `<button>` with an `aria-label`. The sphere visuals are `aria-hidden`; the flat grid fallback is the canonical structure assistive tech sees.
- Mobile (<768px viewport): sphere shrinks to ~80vw, drag-only (no cursor-follow), and the TopBar's Undo/Redo/Paste collapse into icon-only buttons so the yarn-ball button still fits.

## Files

New:
- `src/components/YarnBallMenu.tsx` — Dialog + sphere + items + interaction logic.
- `src/components/YarnBallButton.tsx` — TopBar trigger button with mini yarn-ball icon.
- `src/hooks/use-reduced-motion.ts` — small `prefers-reduced-motion` hook.
- `src/styles/yarn-ball.css` (or appended to `src/styles.css`) — sphere gradients, fiber pattern, transforms.

Edited:
- `src/components/TopBar.tsx` — remove Language, Theme, Patterns, Import, Export, Save, Sign-in cluster; add the new yarn-ball button. Wire props through (the action callbacks already exist; they just get passed to `YarnBallMenu` instead of inline buttons).
- `src/routes/index.tsx` — pass the same callbacks (`onOpenLoad`, `onImport`, `onExport`, `onSave`, `onSignIn`) into `TopBar`/`YarnBallMenu`. No state changes beyond a single `yarnOpen` boolean.
- `src/lib/i18n.ts` — add a `menu` section with: `open`, `title`, `dragHint`, `about`, `github`, `feedback` for en/es/de/pl.

## Technical notes

- Pure CSS 3D, no Three.js. The sphere is a `<div>` with `transform-style: preserve-3d` and `rotateX(rx) rotateY(ry)`. Items are absolutely positioned children with `transform: rotateY(theta) rotateX(phi) translateZ(R)` and an inner wrapper that applies the inverse rotation so the label faces the camera. Z-sorting is handled by the browser (`backface-visibility: hidden` on items).
- Cursor-follow uses a single `mousemove` listener on the dialog content, throttled with `requestAnimationFrame`. Velocity-based: `dRx/dt = k * (cy - mouseY)`, `dRy/dt = k * (mouseX - cx)`. Idle drift is added when the cursor is near center.
- Drag uses pointer events with `setPointerCapture`. Drag delta maps directly to rotation delta.
- Item layout: precomputed Fibonacci sphere points for N items (N is small, ~10), so distribution stays even regardless of which items are enabled (e.g. auth items toggle between Sign in vs Sign out + account).
- Front-detection: an item is "front" when its world-space Z is highest after applying current rotation. Cheap to compute per-frame from the same rotation matrix.
- No new npm dependencies.

## Out of scope

- Three.js / WebGL realistic yarn texture (kept as a possible future upgrade).
- Animating the yarn "unwinding" when an item is clicked (nice-to-have, can add later).
- Persisting the rotation between sessions.
