
# Mobile (phone) layout

Goal: when the viewport is narrow (phone, `< md` ≈ 768px), reshape the workspace so the **canvas is pinned at the top (~65% of viewport height)** and **all tools sit underneath in a draggable bottom sheet**. Desktop layout stays exactly as it is today.

## Cost estimate

Medium-sized change. No new features, no backend, no business-logic changes — only layout, responsive containers, and a few new small components. Should land in a small number of build messages (rough ballpark, not a guarantee).

## What changes

### 1. Responsive layout switch in `src/routes/index.tsx`
- Use `useIsMobile()` (already exists) to branch the workspace layout.
- Desktop: untouched (TopBar + WorkspaceTabs + ToolsSidebar | PatternCanvas | AdvancedSettingsSidebar).
- Mobile: vertical stack
  ```text
  [ compact TopBar with hamburger ]
  [ PatternCanvas — 65vh, fills width ]
  [ MobileToolsSheet — draggable, ~35vh default ]
  ```
- The mobile sheet must NOT cover the canvas at rest. It can be dragged up to ~85vh (covers more canvas) and down to a small handle (~48px).

### 2. New `MobileToolsSheet` component
- Built with `vaul` (already a dependency via `src/components/ui/drawer.tsx`) using its non-modal / inline mode, so the canvas remains interactive while the sheet is visible.
- Two stacked horizontally-scrollable rows, plus a small header:
  - **Row 1 — Tools**: Brush, Eraser, Fill, Guideline solid/dashed, Text, Select, Ruler. Each as a chip-sized icon button. Horizontally scrollable with `overflow-x-auto cozy-scrollbar`. Active tool highlighted using existing primary token.
  - **Row 2 — Palette**: in Color mode shows swatches + "add color"; in Symbol mode shows symbol chips. Mode toggle (Colors / Symbols) sits to the left of the row, same as desktop tabs but compact.
- Below the two rows, when expanded, a scrollable area exposes the rest of the desktop sidebar content (CanvasConfigPanel, BackgroundColorButton, SegmentCountsPanel). Hidden when the sheet is collapsed.
- Drag handle (the standard vaul grabber) at the top.

### 3. Compact mobile TopBar + hamburger menu
- Add `isMobile` branch to `src/components/TopBar.tsx` (or a thin `MobileTopBar` wrapper).
- Visible on mobile: logo (small), workspace label ("Chart"), hamburger button on the right.
- Hamburger opens a `Sheet` (side="right") containing:
  - Account / Sign in (existing AuthDialog trigger)
  - Patterns dialog trigger
  - Import StitchFiddle
  - Language switcher
  - Theme toggle
  - "Advanced" entry (opens Export sheet — see #4)
  - Coming-soon "Grading" item (disabled, same copy as desktop)
- Workspace tabs row (Chart / Grading / Advanced) is hidden on mobile; their actions move into the hamburger.

### 4. Advanced / Export on mobile
- Replace the right sidebar with a full-screen `Sheet` (side="bottom", height ~92vh) triggered from the hamburger menu's "Advanced" item.
- Inside, render the existing `AdvancedSettingsSidebar` content as-is. The Export options collapsible (default expanded) stays intact. The sheet itself is dismissable; vertical scrolling inside is enabled via `cozy-scrollbar`.

### 5. Canvas sizing
- On mobile, the PatternCanvas wrapper gets `h-[65vh] w-full` and the existing pinch/pan/zoom continues to work. No changes to canvas internals.
- Ensure body/page does not double-scroll: root container is `h-[100dvh] overflow-hidden flex flex-col`, canvas area is `flex-1 min-h-0`, and the sheet is fixed/absolute over the bottom.

### 6. Region floating menu
- `RegionFloatingMenu` already positions relative to the selection. Verify it stays above the bottom sheet (z-index) and clamps to canvas bounds on small widths. Add `max-w-[calc(100vw-1rem)]` and `flex-wrap` to its container if needed.

## Technical notes

- Breakpoint: rely on `useIsMobile()` (768px). Render two different trees rather than trying to make the desktop sidebars responsive — cleaner and less regression risk.
- New files:
  - `src/components/MobileToolsSheet.tsx`
  - `src/components/MobileTopBar.tsx` (or inline `isMobile` branch in TopBar)
  - `src/components/MobileAdvancedSheet.tsx` (thin wrapper around existing AdvancedSettingsSidebar)
- Reuse all existing state and handlers from `src/routes/index.tsx` — the mobile components receive the same props the desktop sidebars currently receive. No duplication of tool/palette/segment logic.
- Use `vaul` `Drawer` with `modal={false}` and a controlled snap-point API for the draggable sheet so the canvas remains tappable.
- Styling stays in semantic tokens (`bg-card`, `border-border`, `text-muted-foreground`, etc.) — no hard-coded colors.
- No changes to grading logic, repeat regions, export, or any business code.

## Out of scope

- Landscape phones get the same layout (no separate landscape tuning).
- Tablet (`md`–`lg`) keeps the desktop layout for now.
- No PWA / install banner work.
