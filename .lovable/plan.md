## Goal
Use the dusty rose color `#e8b7a6` as the hover/focus highlight for items in the Pattern dropdown menu in the top bar.

## Approach
The Pattern menu uses the shared `DropdownMenuItem` component, which highlights items via the `accent` / `accent-foreground` design tokens on `:focus`. Changing those tokens globally would recolor every dropdown in the app, so we'll scope the change to just the Pattern menu.

## Changes

**`src/components/TopBar.tsx`** — only the Pattern `DropdownMenuContent`:
- Add a `className` to each of its `DropdownMenuItem`s (New pattern, Save, Save As, Open library, Import, Export) that overrides the focus background and foreground:
  - `focus:bg-[#e8b7a6] focus:text-[#3E3A36] data-[highlighted]:bg-[#e8b7a6] data-[highlighted]:text-[#3E3A36]`
  - The dark text (`#3E3A36`, the palette's charcoal) keeps contrast readable on the rose background in both light and dark themes.
- Leave the Settings and Account dropdowns untouched so the change is scoped to the Pattern menu only.

No other files need to change — palette, tokens, and other menus stay as they are.

## Tip
Simple color tweaks like this can also be done via Visual Edits without using credits. Useful for trying out colors live.