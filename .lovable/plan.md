## Goal

When the select tool has an active region, let the user right-click to open a context menu with a toggle: **Include background color**. The toggle controls whether cells matching the canvas background are treated as filled or as empty during every selection operation (move, copy/paste, resize, flip, rotate, repeat/tile) and reflects in the live preview overlay.

## Behavior

- **Default**: Include background = ON (current behavior — every cell in the selection rectangle, including ones colored with the canvas background, is part of the stamp).
- **When OFF**: Any cell whose color equals the current `config.backgroundColor` is treated as `null` (transparent) for the entire selection pipeline. Symbols on those cells are still preserved (only the color layer is masked), so a stitch symbol drawn on a "background" cell isn't lost.
- The flag is stored per-selection in component state and resets when the selection is cleared or the canvas background color changes.
- The selection floating toolbar and the live move/paste preview render masked cells as transparent so the user can see what will actually be copied/moved.

## UX

1. Wrap the selection rectangle area in a `ContextMenu` (shadcn). Right-click anywhere inside the active selection opens a menu containing:
   - `ContextMenuCheckboxItem` — "Include background color" (checked by default)
   - Separator
   - Existing actions mirrored for convenience: Copy, Flip H, Flip V, Rotate 90°, Delete, Clear selection
2. Existing floating toolbar above selection stays unchanged; the checkbox lives only in the right-click menu (per request).
3. When toggled OFF, the in-canvas selection preview dims/hides background-colored cells (uses checkerboard / transparent fill) so the masking is visible before any action.

## Implementation

### `src/lib/tools.ts`
- Add a pure helper `maskBackground(stamp, bgColor): stamp` that returns a copy where any cell equal (case-insensitive) to `bgColor` becomes `null`.
- Update `copySelection`, `transformSelection`, `moveSelection`, `resizeSelection` to accept an optional `opts: { excludeColor?: string | null }`. When `excludeColor` is provided, the lifted stamp is masked **before** the transform/paste, and during clear-step the original cells equal to `excludeColor` are left untouched (so background pixels stay in place when moving/transforming a region).
  - For `copySelection`, masking applies to the returned stamp (clipboard).
  - For `moveSelection` / `transformSelection` / `resizeSelection`, both the lifted stamp and the clear step use the mask: only non-background cells are lifted and only those original positions are cleared.
- Symbols layer is unaffected — only the color-layer call passes `excludeColor`.

### `src/routes/index.tsx`
- New state: `const [includeBg, setIncludeBg] = useState(true);`
- Reset `includeBg` to `true` whenever `selection` becomes `null` or `config.backgroundColor` changes.
- In `handleCopySelection`, `handleTransformSelection`, `handleMoveSelection`, `handleResizeSelection`, `handlePasteCommit` (for repeat/tile via existing flow), pass `{ excludeColor: includeBg ? null : config.backgroundColor }` to the **colors** call only.
- Pass `includeBg`, `onIncludeBgChange`, and `backgroundColor` into `<PatternCanvas />`.

### `src/components/PatternCanvas.tsx`
- Accept new props: `includeBackground: boolean`, `onIncludeBackgroundChange: (v: boolean) => void`.
- Wrap the rendered selection rectangle (the moving overlay container around lines ~1759–1822) in `<ContextMenu><ContextMenuTrigger asChild>…</ContextMenuTrigger><ContextMenuContent>…</ContextMenuContent></ContextMenu>` from `@/components/ui/context-menu`.
- Menu items: checkbox toggle + existing actions wired to the same handlers as the floating toolbar.
- In the selection preview render path (the cells inside the selection bounds, ~1600 and ~1714), when `!includeBackground` and a cell color equals `config.backgroundColor`, render it with the empty/transparent style instead of the solid fill so users see the mask. Symbols stay visible.

### i18n
- Add new keys under `selection`: `includeBackground` ("Include background color") plus tooltip/description used in the context menu. Wire through `useI18n`.

## Out of scope

- No changes to symbol-layer masking (symbols always travel with the selection).
- No persistence of the toggle across sessions; it resets with selection.
- No new toolbar button — toggle is exclusively in the right-click menu, as requested.
