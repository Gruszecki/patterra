# Snap graded row count to vertical full-repeat heights

## Goal
When the user grades to a new size and one or more **vertical** repeat regions are set to **"only full repeats"** mode, the destination row count must allow each such region to extend by a whole number of full repeats. Today the row target comes only from `targetCounts(height × rowGauge)`, so a whole-mode vertical repeat often ends up with zero added rows (it can't grant a partial tile and there isn't room for a full one).

This change applies the same idea **only when "only full repeats" is on**, and when there are several qualifying vertical repeats it snaps using the **LCM** of their source heights so every one of them fits an integer number of times.

Horizontal repeats and non-whole mode are not affected.

## Behavior

For a given target (cols, rows) requested by the user:

1. Collect every region that is a repeat with `direction.vertical = true` AND `mode = "whole"`.
2. If none → use rows as-is (current behavior).
3. Otherwise:
   - Let `srcRowsTotal` = source row count.
   - Let `repeatSrcSum` = sum of `region.height` for those regions (the rows they occupy in source).
   - Let `nonRepeatRows` = `srcRowsTotal − repeatSrcSum` (rows that don't expand vertically).
   - Compute `unit = LCM(region.height for each qualifying region)`.
   - Compute `extra = rows − srcRowsTotal`. Snap `extra` to the nearest non-negative multiple of `unit` (round to nearest; ties round up; never below 0).
   - Final `rows = srcRowsTotal + snappedExtra`.
   - When shrinking (`rows < srcRowsTotal`), keep current behavior — don't snap; the existing placement logic already handles it.

The same logic could later mirror to horizontal, but the user only asked about vertical, so we keep it vertical-only.

## Where to change things

### `src/lib/grading-resize.ts`
Add an exported helper:

```ts
export function snapRowsForWholeRepeats(
  rows: number,
  srcRows: number,
  regions: GradingRegion[],
): number
```

It returns the (possibly snapped) row count following the rules above. Uses a small local `gcd`/`lcm`. No-op when shrinking, when no qualifying region exists, or when `extra <= 0`.

### Caller(s) that compute the target row count
The natural call site is wherever `targetCounts(...)` is consumed to build the destination grid for a graded size — i.e. where `resampleGrid({ dstRows, ... })` is invoked. Likely candidates (to be confirmed by reading during build):

- `src/components/CanvasConfigPanel.tsx`
- `src/components/GradingSidebar.tsx`
- possibly `src/lib/grading.ts`

At each call site, after computing `{ cols, rows } = targetCounts(...)`, pass `rows` through `snapRowsForWholeRepeats(rows, srcRows, regions)` before using it as `dstRows`.

No change to `placeAxis` / tiling logic itself — once `dstRows` is a whole-multiple-friendly number, the existing whole-mode allocator already places the repeats correctly.

## Technical notes
- Use integer math; `Math.round(extra / unit) * unit` with a floor at 0.
- LCM helper handles `height = 0` defensively by skipping such regions.
- Pure function, easy to unit-test.

## Out of scope
- Horizontal "snap columns" — not requested.
- Changing UI to show the snapped value back to the user (height in cm stays what the user typed; only the row count used internally is snapped). If you want the cm field to reflect the snap, say so and I'll add it.