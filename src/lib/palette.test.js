import { describe, expect, test } from "bun:test";
import {
  NO_STITCH,
  NO_STITCH_FILL,
  NO_STITCH_HATCH,
  isNoStitch,
  drawNoStitchCell,
} from "./palette";

const luminance = (hex) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
};

const recordingCtx = () => {
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    fills: [],
    points: [],
    fillRect(x, y, w, h) {
      ctx.fills.push([ctx.fillStyle, x, y, w, h]);
    },
    beginPath() {},
    moveTo(x, y) {
      ctx.points.push([x, y]);
    },
    lineTo(x, y) {
      ctx.points.push([x, y]);
    },
    stroke() {},
  };
  return ctx;
};

describe("no stitch cell", () => {
  test("keeps the stored sentinel so already saved patterns still decode", () => {
    expect(NO_STITCH).toBe("#c9c2b8");
    expect(isNoStitch("#C9C2B8")).toBe(true);
    expect(isNoStitch(NO_STITCH_FILL)).toBe(false);
    expect(isNoStitch(null)).toBe(false);
  });

  test("is drawn lighter and with a gentler line than the old gray block", () => {
    expect(luminance(NO_STITCH_FILL)).toBeGreaterThan(luminance(NO_STITCH) + 30);
    const alpha = Number(/([\d.]+)\)$/.exec(NO_STITCH_HATCH)[1]);
    expect(alpha).toBeLessThan(0.5);
  });

  test("paints the light fill, then a hatch only when the cell is big enough", () => {
    const ctx = recordingCtx();
    drawNoStitchCell(ctx, 10, 20, 16, 12);
    expect(ctx.fills).toEqual([[NO_STITCH_FILL, 10, 20, 16, 12]]);
    expect(ctx.strokeStyle).toBe(NO_STITCH_HATCH);
    expect(ctx.points.length).toBe(6);

    const tiny = recordingCtx();
    drawNoStitchCell(tiny, 0, 0, 4, 4);
    expect(tiny.fills.length).toBe(1);
    expect(tiny.points.length).toBe(0);
  });
});
