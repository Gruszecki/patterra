## Changes

### 1. Make new-pattern and load-from-library confirmations dismissible by outside click

In `src/routes/index.tsx`, the two confirmation prompts use Radix `AlertDialog`, which intentionally blocks overlay-click dismissal. Switch both to the regular `Dialog` component (already imported throughout the project) so clicking outside closes the dialog (treated as Cancel — no destructive action runs).

- Replace `AlertDialog/AlertDialogContent/Header/Title/Description/Footer/Cancel/Action` usage for the two confirm prompts with `Dialog/DialogContent/DialogHeader/DialogTitle/DialogDescription/DialogFooter` plus two `Button`s (Cancel + Confirm).
- Cancel button and outside click both just close the dialog (set open to false; for the load prompt also clear `pendingLoad`).
- Confirm button keeps current behavior (proceed with new pattern / load pending pattern).
- Remove the now-unused `AlertDialog*` imports.

The existing `PatternsDialog` removal confirmation stays on `AlertDialog` (destructive delete — should remain explicit).

### 2. Replace ⌘S with Ctrl+S in the Save menu item

In `src/components/TopBar.tsx`, change the shortcut hint span next to "Save" from `⌘S` to `Ctrl+S`.

### Technical details

- Files edited: `src/routes/index.tsx`, `src/components/TopBar.tsx`.
- No i18n keys change; only the JSX shell of the two confirm prompts and one shortcut label.
- `Dialog` from `@/components/ui/dialog` already dismisses on overlay click and Escape by default, which is the desired behavior.
