# Fix: phone shows desktop layout (squeezed canvas) even in incognito

## Diagnosis

`useIsMobile()` decides which tree to render in `src/routes/index.tsx`:

```ts
const [isMobile, setIsMobile] = useState<boolean | undefined>(undefined);
// ...
return !!isMobile;
```

- Initial value is `undefined` → `!!isMobile` is `false`.
- SSR (and the first client render before `useEffect` runs) therefore always emits the **desktop** tree.
- On a real phone the effect should run and flip to mobile, but:
  - There's a measurable flash of desktop on slow phones.
  - Any hydration mismatch around that branch can leave the SSR desktop HTML in place.
  - Some mobile browsers (especially in incognito, where service workers / cached JS aren't available) render the SSR HTML before the bundle finishes booting — so users see the desktop layout squeezed into 360 CSS px.

The viewport meta tag is already correct (`width=device-width, initial-scale=1` in `src/routes/__root.tsx`), so the only reliable fix is to stop branching on a JS-only `isMobile` boolean for layout structure.

## Approach: CSS-driven responsive switch

Render **both** the desktop and mobile chrome and let Tailwind's `md:` breakpoint (768px, same as today) toggle visibility. The phone will then show the mobile layout on the very first paint, before any JS runs.

### Changes in `src/routes/index.tsx`

1. Stop using `isMobile` to decide which top bar / tools / canvas wrapper to render. Render both, wrap with visibility classes:
   - Desktop `TopBar` wrapper: `hidden md:flex`
   - `MobileTopBar` wrapper: `flex md:hidden`
   - Desktop sidebar (`ToolsSidebar` / `GradingSidebar`): wrap in `hidden md:flex`
   - `MobileBottomTools`: wrap in `block md:hidden`
   - The main `<div className="flex flex-1 ...">` container: use `flex-col md:flex-row` instead of `${isMobile ? "flex-col" : ""}`.
   - The `!isMobile && advancedOpen && <AdvancedSettingsSidebar />` desktop slot: wrap with `hidden md:block`.
   - The `isMobile && ...` mobile Advanced sheet at the bottom: wrap with `md:hidden`.
2. Keep `useIsMobile()` only for behavior that genuinely can't be expressed in CSS (e.g. deciding whether the Advanced panel opens as a sheet vs sidebar at runtime). For pure layout placement, rely on Tailwind classes.

### Trade-offs

- Both component trees mount on every device, so there's a small extra render cost. In this app the mobile and desktop trees share the same hooks/state already (they're siblings inside the same component), so no new data fetching is triggered.
- Event handlers / refs in the hidden tree are inert because the elements are `display: none`.

### Verification

- Hard reload `https://patterra.app` on the phone (incognito): mobile layout must appear on first paint, no desktop flash.
- Desktop ≥ 768px: unchanged — `TopBar`, `ToolsSidebar`, optional `AdvancedSettingsSidebar`, no `MobileBottomTools`.
- Resize a desktop browser from 1200px → 360px: layout swaps instantly at 768px without reload.

## Out of scope

No changes to canvas logic, palette, tools, or styling beyond visibility wrappers. No changes to `useIsMobile` itself (kept for any non-layout uses).
