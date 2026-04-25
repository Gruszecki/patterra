## Problem

jsPDF's built-in `helvetica` font only supports Latin-1 (WinAnsi) encoding. Polish diacritics like **Ż, ó, ć, ł, ą, ę, ń, ś, ź** are dropped or mangled in the exported PDF (title, subtitle, notes, legend headings, "Row N" labels, captions, stitch counts page).

The PNG-rendered chart tiles are **not affected** — those go through the browser canvas which already supports Unicode. Only the direct `pdf.text(...)` calls are broken.

## Fix

Embed a Unicode TrueType font (DejaVu Sans, regular + bold) into the jsPDF instance and use it for every `setFont` call in `src/lib/export.ts`.

### Steps

1. **Add font assets**
   - Download `DejaVuSans.ttf` and `DejaVuSans-Bold.ttf` (open-source, full Polish coverage, ~700 KB each) into `src/assets/fonts/`.
   - These are bundled via Vite as base64 strings using the `?base64` / inline import pattern, so no runtime fetch is needed and SSR/Worker is unaffected (export only runs in the browser anyway).

2. **Create `src/lib/pdf-font.ts`**
   - Export a `registerUnicodeFont(pdf: jsPDF)` helper that:
     - Calls `pdf.addFileToVFS("DejaVuSans.ttf", base64)` + `pdf.addFont("DejaVuSans.ttf", "DejaVu", "normal")`.
     - Same for the bold variant under style `"bold"`.
   - Lazy-loads the base64 strings via dynamic `import()` so the ~1.4 MB font payload is only pulled in when the user actually exports a PDF (keeps initial bundle slim).

3. **Update `src/lib/export.ts`**
   - At the start of `exportPdf`, `await registerUnicodeFont(pdf)`.
   - Replace every `pdf.setFont("helvetica", ...)` (12 call sites) with `pdf.setFont("DejaVu", ...)`.
   - Leave canvas (`ctx.font = ...`) calls untouched — they already render Polish correctly.

### Files touched
- `src/assets/fonts/DejaVuSans.ttf` (new)
- `src/assets/fonts/DejaVuSans-Bold.ttf` (new)
- `src/lib/pdf-font.ts` (new)
- `src/lib/export.ts` (swap font name in 12 setFont calls + register font once)

### Notes / trade-offs
- **Bundle impact**: dynamic import keeps it out of the main chunk; only loaded on PDF export.
- **Alternative font**: if you'd prefer a lighter file, Noto Sans subset to Latin Extended-A is ~120 KB and still covers all Polish characters. Default plan uses DejaVu for full European coverage (also fixes Czech, Hungarian, German, Spanish accents in one go).
- No UI changes needed — fix is fully internal.