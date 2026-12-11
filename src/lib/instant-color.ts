import { normalizeHex, PALETTE_MAX } from "@/hooks/use-palette";

// Do not depend on addColor's return value: React may defer its state update.
export function addAndSelectColor(
  value: string,
  palette: string[],
  addColor: (color: string) => boolean,
  selectColor: (color: string) => void,
) {
  const hex = normalizeHex(value);
  if (!hex) return;
  const existing = palette.find((color) => color.toLowerCase() === hex);
  if (existing) {
    selectColor(existing);
    return;
  }
  if (palette.length >= PALETTE_MAX) return;
  addColor(hex);
  selectColor(hex);
}