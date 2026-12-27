import { describe, expect, test } from "bun:test";
import { canvasPixelBounds } from "./canvas-pixel-bounds";

describe("canvas replacement bounds", () => {
  for (const dpr of [1, 1.25, 2, 3]) {
    test(`cells and cleared rows share whole-pixel edges at ${dpr} DPR`, () => {
      const w = 28.2, h = 20.68;
      for (let r = 0; r < 40; r++) {
        const row = canvasPixelBounds(0, r * h, 30 * w, h, dpr);
        for (let c = 0; c < 30; c++) {
          const cell = canvasPixelBounds(c * w, r * h, w, h, dpr);
          expect(cell.y).toBe(row.y);
          expect(cell.height).toBe(row.height);
          expect(cell.x * dpr).toBeCloseTo(Math.round(c * w * dpr + 1e-7), 10);
          const next = canvasPixelBounds((c + 1) * w, r * h, w, h, dpr);
          expect(cell.x + cell.width).toBeCloseTo(next.x, 10);
        }
      }
    });
  }
});