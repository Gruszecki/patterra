import { describe, expect, it } from "bun:test";
import { isPatternClipped, nextJoystickVisibility } from "./mobile-canvas-controls";

describe("mobile joystick visibility", () => {
  it("automatically turns on when zooming from a fitting chart to a clipped chart", () => {
    expect(isPatternClipped(600, 400, 300, 500)).toBe(true);
    expect(nextJoystickVisibility(false, false, true)).toBe(true);
  });
  it("automatically turns off when zooming out until the full chart fits", () => {
    expect(isPatternClipped(300, 400, 300, 500)).toBe(false);
    expect(nextJoystickVisibility(true, true, false)).toBe(false);
  });
  it("keeps a manually disabled joystick off while editing or zooming further into a clipped chart", () => {
    expect(nextJoystickVisibility(false, true, true)).toBe(false);
  });
  it("keeps the joystick on while painting or pinching without crossing the fit boundary", () => {
    expect(nextJoystickVisibility(true, true, true)).toBe(true);
  });
  it("allows turning the joystick on manually even when the chart fits", () => {
    expect(nextJoystickVisibility(true, false, false)).toBe(true);
  });
  it("detects vertical clipping and ignores subpixel rounding", () => {
    expect(isPatternClipped(200, 600, 300, 500)).toBe(true);
    expect(isPatternClipped(300.5, 500.5, 300, 500)).toBe(false);
  });
});