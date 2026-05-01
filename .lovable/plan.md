# Consistent top-bar menus

## New top-bar layout

```
[Undo] [Redo] [Paste]   [Pattern ▾]   [Library]   [Save pattern]   [Settings ⚙]   [Account]
```

## Pattern menu (new)

A `DropdownMenu` labeled **Pattern**. Items:
- **New pattern** — confirms before discarding unsaved edits, then resets canvas to defaults.
- **Save** — same handler as the standalone Save button (kept for File-menu completeness).
- **Open library…** — opens the saved-patterns dialog.
- ─── separator ───
- **Import…** — moved out of Settings.
- **Export…** — moved out of Settings.

## Library

- The existing top-bar "Patterns" button is renamed to **Library** (keeps `FolderOpen` icon and `onOpenLoad` handler).
- Also accessible via **Open library** inside the Pattern menu.

## Settings menu (trimmed)

Keeps only: Language (sub-menu) and Theme toggle. Import/Export entries removed.

## "New pattern" behavior

- If the canvas is empty / matches a freshly loaded saved pattern → reset immediately.
- Otherwise show a confirmation (`AlertDialog`) warning that unsaved changes will be lost.
- On confirm: reset `config` to defaults, `history.reset` with blank colors/symbols, empty guidelines, no selection; clear the currently-loaded pattern id and `currentName`.

## Files to change

- `src/components/TopBar.tsx`
  - Add **Pattern** dropdown with the items above.
  - Rename the Patterns button label to **Library**.
  - Remove Import/Export from the Settings dropdown.
  - New props: `onNewPattern: () => void` (Save/Import/Export/OpenLoad already wired).
- `src/routes/index.tsx`
  - Add `handleNewPattern` (with dirty-check + `AlertDialog` state) and pass to `TopBar`.
  - Track a simple "dirty" flag (or compare against last-loaded snapshot) to decide whether to prompt.
- `src/lib/i18n.ts`
  - Add EN/ES/DE/PL strings: `topbar.pattern`, `topbar.newPattern`, `topbar.openLibrary`, `topbar.library`, `topbar.confirmNewTitle`, `topbar.confirmNewBody`, `topbar.confirmNewConfirm`, `topbar.confirmNewCancel`.
  - Reuse existing `topbar.savePattern`, `import.button`, `export.button`.

## Out of scope

- No changes to Save/Load logic, Tools sidebar, or keyboard shortcuts.
