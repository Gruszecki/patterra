# Gauge propagation + Target sizes redesign

Two focused changes to the Grading sidebar.

## 1. Gauge changes propagate to the chart

Today, editing **Stitches / 10 cm** or **Rows / 10 cm** in Grading only updates `gradingBaseConfig`. It doesn't change the cell aspect ratio that PatternCanvas actually renders, and it doesn't show up back in Chart mode.

Change `handleUpdateBaseGauge` in `src/routes/index.tsx` so a gauge edit updates all three configs in lockstep:

- `gradingBaseConfig` (the reference used for cm → stitches math)
- `gradingConfig` (so the visible grading canvas re-renders with the new stitch shape immediately)
- `mainConfig` (so switching back to the Chart tab — and its `CanvasConfigPanel` preview — reflects the new gauge)

Only `stitchGauge` / `rowGauge` are touched. `rows`, `cols`, `backgroundColor`, and the pixel layers are left alone — this is purely a per-stitch shape change, not a resize.

Recompute the default target sizes from the new gauge as well, so the S/M/L/XL cm values stay anchored to the user's actual chart at the new gauge (unless the user has already started editing them — keep their custom labels/values, only refresh entries that still match a default scale of the previous base).

For the POC keep it simple: regenerate `gradingSizes` from `defaultGradingSizes(newBaseWidthCm, newBaseHeightCm)` and clear `activeGradingSizeId`. Show a small "sizes were recomputed for the new gauge" hint inline.

## 2. Redesign Target sizes as square tiles

Replace the dense one-row-per-size list with a 2-column grid of square cards. Each card is one size and is the primary interactive surface.

Card layout (square, ~aspect-square, `grid grid-cols-2 gap-2`):

```text
┌─────────────────┐
│  S       [×]    │   ← label (editable inline on click) + remove
│                 │
│   ┌────────┐    │   ← mini chart preview, sized proportional to widthCm × heightCm
│   │░░░░░░░░│    │     vs the base. Active size gets primary-tinted fill + ring.
│   └────────┘    │
│                 │
│  12 × 14 cm     │   ← cm values (click → inline number inputs)
│  26 × 42 st     │   ← computed target stitches × rows (read-only)
└─────────────────┘
```

Interactions:
- Click anywhere on the card → selects that size (sets `activeGradingSizeId`).
- Active card: `border-primary`, subtle `bg-primary/10`, check badge in the corner.
- Label and the two cm numbers are inline-editable (focus reveals a small input; blur commits). No row of cramped inputs.
- Remove `[×]` in the top-right corner, only visible on hover/active.
- "Add" becomes a dashed-border square tile at the end of the grid with a centered `+`.

Below the grid keep a single primary action bar:
- "Resulting chart: 26 × 42" (from `previewCounts`)
- "Apply to workspace" button, disabled until a size is selected

This removes the "Resulting chart" box duplication and the multi-input row, and makes each size feel like a tangible swatch you can pick.

## Technical details

Files:
- `src/routes/index.tsx`
  - `handleUpdateBaseGauge`: also call `setGradingConfig` and `setMainConfig` with the patch; recompute `gradingSizes` via `defaultGradingSizes` from the new base; reset `activeGradingSizeId`.
- `src/components/GradingSidebar.tsx`
  - Replace the `<ul>` of rows under "Target sizes" with a `grid grid-cols-2 gap-2` of square tiles (`aspect-square`).
  - Each tile is a `<button>`-like container handling selection on click; inner editable fields use `stopPropagation`.
  - Mini preview: a div sized by `widthCm / maxWidthCm` × `heightCm / maxHeightCm` against the largest size in the list, capped at ~70% of the tile.
  - Stitch count per tile computed with `targetCounts(sz.widthCm, sz.heightCm, baseConfig)` — import `targetCounts` from `@/lib/grading-resize`.
  - "Add" tile uses dashed border + centered `Plus` icon.
  - Keep all existing props; no new props needed.

Non-goals:
- No changes to regions, gauge math, resampler, or persistence.
- No changes to `CanvasConfigPanel` itself — the existing stitch-shape preview there will simply reflect the propagated values.

## Validation

- In Grading, change Stitches/10 cm from 22 → 11. Cells in the grading canvas become twice as wide. Switch to Chart tab → `CanvasConfigPanel` shows the same new gauge and stitch preview.
- Target size tiles re-render with proportional mini previews; clicking one highlights it; "Apply to workspace" resizes the grading chart.
- Editing a tile's cm values updates the mini preview and the "x × y st" footer live.
