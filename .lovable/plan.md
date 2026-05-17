## Goal

Prove the core grading idea with the smallest possible feature:
- Each chart has real physical dimensions derived from gauge.
- The user defines target sizes (cm × cm).
- For each size, the system computes new column/row counts and produces a resized chart by adding/removing rows and columns (no pixel stretching, no region-aware logic yet).

Region overlays (Anchor/Repeat/Growth) stay in the UI but are unused by the resizer in this POC — they're already a separate, non-destructive layer, so we just leave them as visual annotations for the next iteration.

## Scope of this POC

In:
- Show base chart's physical size (cm) using existing `stitchGauge`/`rowGauge`.
- A "Sizes" panel in the Grading sidebar where the user can add/edit/delete sizes (label + width cm + height cm). Seeded with S/M/L/XL.
- For the selected size, compute target `cols`/`rows` from gauge.
- Apply a simple resampler that grows or shrinks the grading workspace chart to those counts.
- Show the resized chart in the existing grading canvas.

Out (explicitly deferred):
- Region-aware scaling (Anchor/Repeat/Growth still render but don't drive math).
- Centering motifs, repeat tiling, smart row insertion.
- Multi-size export — only the currently selected size renders.

## UX

In the Grading sidebar (left), add a new "Sizes" section above the existing "Assign region" section:

```text
Base size:  16.4 × 13.3 cm   (cols×rows from main chart)

Target sizes
○ S    12 × 14 cm     [edit] [×]
● M    16 × 18 cm     [edit] [×]   ← active
○ L    20 × 22 cm     [edit] [×]
○ XL   24 × 26 cm     [edit] [×]
[+ Add size]

Resulting chart: 35 cols × 54 rows
[Apply to workspace]
```

- Selecting a size previews the computed cols×rows.
- "Apply to workspace" runs the resampler and commits the new grid to `gradingHistory` (so undo works, main chart untouched).
- Exiting grading discards everything as today.

## Resampling algorithm (POC)

Pure function in a new module — no UI logic, easy to extend later.

```ts
// src/lib/grading-resize.ts
export function targetCounts(widthCm: number, heightCm: number, cfg: CanvasConfig) {
  const cols = Math.max(1, Math.round((widthCm  / 10) * cfg.stitchGauge));
  const rows = Math.max(1, Math.round((heightCm / 10) * cfg.rowGauge));
  return { cols, rows };
}

export function resampleGrid(state: GridState, targetRows: number, targetCols: number): GridState
```

Strategy: nearest-neighbour index mapping per axis. For each new row `r'` pick source row `floor(r' * srcRows / dstRows)`; same for columns. Apply to every cell layer (yarn color, symbol, etc.) plus to `selection`/guidelines (cleared or rescaled — cleared is fine for POC). Background, gauge and other `CanvasConfig` fields are preserved; only `rows`/`cols` change.

This is the "stretch by duplicating/dropping whole stitches" behavior — knit-correct in that we never invent sub-stitch pixels, and good enough to validate the workflow before adding repeat-region logic.

## Data model

Sizes live only in grading workspace state (ephemeral, not persisted with the pattern in this POC):

```ts
// src/lib/grading.ts (extend existing file)
export interface GradingSize {
  id: string;
  label: string;       // "S", "M", ...
  widthCm: number;
  heightCm: number;
}
```

## Files to add / change

- `src/lib/grading.ts` — add `GradingSize` type + `createSizeId()`; keep existing region exports untouched.
- `src/lib/grading-resize.ts` (new) — `targetCounts`, `resampleGrid` (pure, unit-testable).
- `src/components/GradingSidebar.tsx` — add Sizes section above Regions; new props: `baseConfig`, `sizes`, `activeSizeId`, `previewCounts`, `onAddSize`, `onUpdateSize`, `onRemoveSize`, `onSelectSize`, `onApplySize`.
- `src/routes/index.tsx` — new state: `gradingSizes`, `activeGradingSizeId` (seeded with S/M/L/XL on `enterGrading`, reset on exit). Handlers wire sidebar → `resampleGrid` → `gradingHistory.commit({ ...resampled, rows, cols })` and update `gradingConfig.rows/cols` in lockstep.

## Non-goals / invariants

- Main chart is never mutated (already guaranteed by existing workspace split).
- No backend, no persistence changes, no schema changes.
- Regions remain decorative in the POC; resampler ignores them.
- No new dependencies.

## Validation

- Add a size larger than base → chart grows, every original cell still recognizable (duplicated rows/cols), undo restores previous grading state.
- Add a size smaller than base → chart shrinks without crashing on empty selection.
- Switching back to Main tab still shows the untouched original.
