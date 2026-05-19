## Re-enable the Grading tab

Restore the Grading tab in `src/components/WorkspaceTabs.tsx` to a fully functional tab, matching the Chart tab's pattern.

### Change

Replace the disabled Grading button with an active one:
- Re-add `aria-selected={workspace === "grading"}` and `onClick={() => onChange("grading")}`
- Remove `disabled`, `aria-disabled`, `e.preventDefault()`, `title`, and the "Coming soon" badge
- Use the same conditional className as the Chart tab (active = `bg-card text-foreground shadow-[var(--shadow-soft)]`, inactive = `text-muted-foreground hover:bg-card/60 hover:text-foreground`)
- Keep the `Shirt` icon and "Grading" label

No other files change — `GradingSidebar`, grading logic, and the workspace switching wiring already exist and were untouched when the tab was disabled.
