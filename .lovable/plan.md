# Multi-page Stitch Fiddle import

Yes — this is doable. The uploaded "Kiki Coffee 1" PDF is a 16-page chart where each page is a tile of the full grid. Every page prints the absolute row numbers down the side and the absolute column numbers across the top/bottom (e.g. page 1 shows cols 141→106, page 2 shows cols 105→70, etc., and rows 196→… on each page). That means we can stitch tiles together by their printed coordinates without any guesswork.

Today's importer only reads the **last page** and assumes it contains the full chart. We'll generalize it to handle N pages.

## Approach

1. Render every page (skip the legend-only first page if present) and run the existing `findChartGeometry` on each to locate that page's grid box and read the row/column number ribbons.
2. For each page, capture the **absolute** min/max row and min/max column numbers from its ribbons. That tells us where the page sits in the full pattern.
3. Compute the full pattern size as `rows = max(row numbers across all pages)` and `cols = max(col numbers across all pages)`.
4. Build a unified palette by clustering colors sampled from **all** chart pages combined (same quantize-and-rank logic as today, just over the union of samples).
5. Allocate one big `(rows × cols)` grid of `null`. For each page, sample its cells with the existing `sampleChart` routine and copy them into the correct absolute slice of the big grid using the page's row/column offsets. Stitch Fiddle numbers rows from the bottom, so we map `absoluteRow → gridRow = totalRows - absoluteRow`.
6. Return the assembled `{ rows, cols, grid, palette, paletteNames }` — the rest of the import flow (preview, "Save as new" / "Replace", filename → project name, palette sync) keeps working unchanged.

## Edge cases handled

- **Single-page PDFs**: still work — one tile covering the whole pattern.
- **Legend page**: detected as a page where `findChartGeometry` returns null; skipped.
- **Overlapping tiles**: if two pages share a row/column number, later samples win (they should agree anyway).
- **Missing tiles**: any cells not covered by any page stay `null` (empty), so the user sees what's missing rather than getting a silent crop.
- **Progress feedback**: parsing 16 pages takes a few seconds. We'll surface a "Parsing page X of N…" status in the import dialog so the UI doesn't look frozen.

## Files to change

- `src/lib/stitch-fiddle-import.ts`
  - Refactor `parseStitchFiddlePdf` to iterate over all pages, collect per-page `{ geometry, rowMin, rowMax, colMin, colMax, page }` tiles, compute global `rows`/`cols`, build a unified palette from all tiles, and stitch sampled cells into one grid.
  - Add a small helper to read the absolute row/column ranges from the number ribbons that `findChartGeometry` already clusters (extend its return value or expose a sibling helper).
  - Optional `onProgress?: (done, total) => void` callback so the dialog can show progress.
- `src/components/ImportStitchFiddleDialog.tsx`
  - Pass an `onProgress` handler that updates a "Parsing page X of N" line shown while a file is being read (single-file and multi-file flows).
- `src/lib/i18n.ts`
  - Add a `parsingPage(done, total)` string in all four locales for the progress label.

## Out of scope

- Reordering tiles when a user feeds in pages out of order — not needed; we key off the printed numbers, not page order.
- Reading the legend page for color names. We already prefer chart-sampled colors, and that becomes even more important across multiple pages.
