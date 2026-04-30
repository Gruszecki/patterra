## Goal

In the Patterns dialog (load/save mode), replace the current vertical list of saved patterns with a gallery of cards. Each card shows a small thumbnail preview of the pattern, the name, key details (size and gauge), and Load + Delete buttons.

## What changes

### 1. New helper: lightweight thumbnail renderer

Create `src/lib/pattern-thumbnail.ts` with a small pure-canvas function:

- `renderPatternThumbnail(pattern: SavedPattern, maxPx = 240): string` — returns a PNG data URL.
- Computes cell aspect from `stitchGauge` / `rowGauge`, fits the whole chart inside a `maxPx × maxPx` box preserving aspect ratio, paints the background color, then fills each cell with its grid color (skipping nulls). No labels, no segment counts, no symbols — pure color preview, fast even for 200×200 grids.
- Returns the canvas `toDataURL("image/png")`. Safe to call client-side only (guards `typeof document`).

We don't reuse `renderChartCanvas` from `src/lib/export.ts` because it draws labels, gutters, symbols, and assumes large cell sizes — wrong scale and far too expensive for a gallery.

### 2. Update `PatternsDialog` to gallery layout

In `src/components/PatternsDialog.tsx`:

- After `patterns` is loaded, compute thumbnails in a `useMemo` keyed by `p.id` + `p.updatedAt` so they regenerate when a pattern changes but are stable across re-renders.
- Replace the `<ul className="divide-y ...">` with a responsive grid: `grid grid-cols-2 sm:grid-cols-3 gap-3 p-3` inside the existing scroll container. Increase the container height a bit (`max-h-[28rem]`) to accommodate cards.
- Each card:
  - Rounded tile with border, subtle hover ring.
  - Thumbnail area with fixed aspect (use `aspect-square` with the image `object-contain` and centered, on a muted background) so cards align even if patterns have different aspect ratios.
  - "Current" badge overlaid top-right when `p.id === currentId`.
  - Below thumbnail: pattern name (truncated, 1 line, medium weight), details line (`{rows}×{cols} · gauge {stitchGauge}/{rowGauge} · {date}`) in muted small text.
  - Action row: in load mode, a primary "Load" button that fills width; a Trash icon button next to it. In save mode, only the Trash icon button (consistent with current behavior — saving uses the input + footer buttons, list is for reference / deletion).
- Empty and loading states stay the same (centered message inside the container).

### 3. Dialog width

The dialog is currently `max-w-lg`. Bump to `max-w-2xl` so 3 columns breathe on desktop while still working on mobile (2 columns at small widths).

### 4. No other files affected

- No DB / schema changes.
- No i18n string changes (existing keys cover name, details, load, delete, current, empty, header).
- `src/lib/patterns.ts` unchanged — `SavedPattern` already carries everything the thumbnail needs.

## Layout sketch

```text
┌──────────────────────────── Load pattern ─┐
│ Saved (5)                                  │
│ ┌──────┐ ┌──────┐ ┌──────┐                 │
│ │ thumb│ │ thumb│ │ thumb│   ← gallery     │
│ │      │ │ [now]│ │      │                 │
│ ├──────┤ ├──────┤ ├──────┤                 │
│ │Name  │ │Name  │ │Name  │                 │
│ │40x30 │ │24x24 │ │60x40 │                 │
│ │[Load]│ │[Load]│ │[Load]│ 🗑              │
│ └──────┘ └──────┘ └──────┘                 │
└────────────────────────────────────────────┘
```

## Technical notes

- Thumbnail rendering runs in the browser only; guard with `typeof document !== "undefined"` and return an empty string on the server (cards render with the muted background fallback until hydration).
- Thumbnails are generated synchronously on render; for typical pattern sizes (≤200×200) this is sub-millisecond. If a user has many patterns the work is cached via `useMemo`.
- Keep `image-rendering: pixelated` on the `<img>` so the small color cells stay crisp instead of being blurred by browser smoothing.
