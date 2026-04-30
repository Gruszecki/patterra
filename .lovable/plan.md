## Goal

Replace the current flat conic-gradient yarn ball with a proper 3D, hand-drawn, cozy yarn ball — something that genuinely looks like a soft ball of wool sketched in a children's-book style, not a flat striped disc.

## What's wrong today

The current sphere is a stack of `conic-gradient` rings on a single `<div>`. Conic gradients are flat 2D pies — they always face the camera and don't wrap around the sphere, so when the ball rotates the "fibers" slide weirdly across the surface and the ball reads as a flat coaster, not a 3D object. There's also no hand-drawn quality: edges are mathematically clean and the colors are uniform.

## Approach: layered SVG yarn strands with painterly shading

Instead of CSS gradients, render the yarn ball as an inline **SVG** with multiple hand-drawn-looking yarn strand paths, then apply painterly highlights and shadow on top. SVG gives us:
- Real curved strand paths that wrap around the sphere shape (using elliptical arcs whose curvature varies with position, faking the wrap).
- Wobbly, slightly imperfect stroke geometry — the "hand-drawn" feel.
- A subtle pencil/crayon stroke filter (`feTurbulence` + `feDisplacementMap`) that gives every line a soft jittery edge, like it was sketched.
- Layered drop-shadow + inner glow for cozy depth.

The whole SVG sits inside the existing rotating `.yarn-sphere` `<div>`, so the rotation logic, item placement, drag, and cursor-follow all keep working unchanged. Only the visual skin of the ball changes.

### Visual recipe

```
[ ambient drop shadow under ball ]
  └─ [ SVG, viewBox 0 0 200 200, circle clip ]
       ├─ base sphere fill: radial gradient (warm cream → caramel)
       ├─ ~14 yarn strand paths (elliptical arcs, varying tilt 0–180°)
       │    stroke: warm wool color, width ~6, round caps
       │    filter: gentle displacement (hand-drawn jitter)
       ├─ ~14 cross-hatch strands (perpendicular bundle, slightly thinner & lighter)
       ├─ a few darker "shadow strands" tucked in the lower-right
       ├─ a few lighter "highlight strands" near upper-left
       ├─ soft inner shadow ring (radial gradient, bottom-right)
       ├─ soft specular highlight blob (upper-left, elliptical, blurred)
       └─ optional: tiny loose yarn end curling off the top-right
```

The strands are not full great-circles wrapping a real 3D sphere — that would need WebGL. They are **elliptical arcs whose minor axis varies smoothly across the ball**, which is the standard 2D illustration trick for "ball of yarn" and reads as 3D once paired with the radial shading.

### Hand-drawn feel

- Every strand stroke uses a shared SVG filter:
  ```
  <filter id="wobble">
    <feTurbulence baseFrequency="0.9" numOctaves="2" seed="3" />
    <feDisplacementMap in="SourceGraphic" scale="1.2" />
  </filter>
  ```
  This gives lines a hand-sketched jitter without animation cost.
- Stroke colors use the existing warm theme tokens (cream/caramel/rose in light, deep mauve/rust in dark), with each strand slightly varying in shade so the ball reads as many threads, not one solid color.
- A faint paper-grain overlay (very low-opacity SVG noise) on top sells the cozy illustration feel.

### 3D when rotating

Since it's still inside the rotated `.yarn-sphere` div, the whole SVG tilts with `rotateX/rotateY` exactly like before. To fight the "flat coaster" problem more, the SVG also gets a subtle rim darkening around its circular edge (inner shadow), which keeps the silhouette reading as a sphere from any rotation angle.

### Light vs dark mode

Two color sets stored as CSS custom properties on `.yarn-sphere`, so the SVG strokes pick them up via `currentColor` and `var(...)`. Light: warm cream + dusty rose + caramel highlights. Dark: deep mulberry + rust + rose-gold highlights.

### Trigger button

The small yarn-ball icon in the TopBar (`YarnBallButton`) currently uses the same flat gradients. Replace its inner span with a tiny version of the same SVG (no strands filter, just 4–5 strokes for clarity at 32px) so the button matches the menu.

## Files to change

- **`src/components/YarnBallMenu.tsx`** — replace the empty `<div className="yarn-sphere">` with a `<YarnBallSphere />` component that renders the SVG. Rotation transform stays on the same div.
- **`src/components/YarnBallSphere.tsx`** *(new)* — the SVG illustration. Pure presentational, accepts a `size` prop. Strand path data is generated once at module load (deterministic seeded randomness so it looks hand-drawn but not jittering on each render).
- **`src/components/YarnBallButton.tsx`** — swap the gradient `<span>` for a small inline SVG variant of the same illustration.
- **`src/styles.css`** — strip the conic-gradient `.yarn-sphere` background, `::before`, and `::after` rules. Keep the box (border-radius, transform-style, drop shadow) so the rotation/perspective scaffolding still works. Add the warm/dark color custom properties the SVG reads.

## Out of scope

- True great-circle yarn wrapping a real 3D sphere (would require Three.js — explicitly ruled out earlier).
- Animating the strands (e.g. unraveling on click). Can be added later.
- Replacing the menu chips' look — they keep the current style.

## Risk / fallback

If the `feDisplacementMap` filter is too expensive on low-end devices, it's gated behind `prefers-reduced-motion: no-preference` (or simply removed if QA shows jank) — strands still look hand-drawn enough thanks to slight per-path randomization in the geometry itself.
