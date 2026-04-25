// Registers a Unicode-capable font (DejaVu Sans) with a jsPDF instance so
// PDF text rendering supports characters jsPDF's built-in Helvetica drops —
// notably Polish diacritics (ą, ć, ę, ł, ń, ó, ś, ź, ż) and other extended
// European letters.
//
// The font payload is large (~1.4 MB across regular + bold), so we lazy-load
// each base64 module. exportPdf is the only call site and only runs when the
// user explicitly clicks "Export to PDF", so this never affects initial page
// load.

import type { jsPDF } from "jspdf";

export const PDF_FONT_NAME = "DejaVu";

let registered: WeakSet<jsPDF> | null = null;

export async function registerUnicodeFont(pdf: jsPDF): Promise<void> {
  // A given jsPDF instance only needs the font added once.
  if (!registered) registered = new WeakSet();
  if (registered.has(pdf)) return;

  const [{ FONT_BASE64: regular }, { FONT_BASE64: bold }] = await Promise.all([
    import("@/assets/fonts/dejavu-sans"),
    import("@/assets/fonts/dejavu-sans-bold"),
  ]);

  pdf.addFileToVFS("DejaVuSans.ttf", regular);
  pdf.addFont("DejaVuSans.ttf", PDF_FONT_NAME, "normal");

  pdf.addFileToVFS("DejaVuSans-Bold.ttf", bold);
  pdf.addFont("DejaVuSans-Bold.ttf", PDF_FONT_NAME, "bold");

  registered.add(pdf);
}
