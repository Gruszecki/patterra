import { describe, expect, it } from "bun:test";
import { selectionScrollTarget } from "./selection-scroll";

describe("selection controls endpoint scrolling", () => {
  it("takes even a small left swipe all the way to the end", () => {
    expect(selectionScrollTarget(-4, 0, 240)).toBe(240);
  });
  it("takes a right swipe all the way back to the start", () => {
    expect(selectionScrollTarget(4, 240, 240)).toBe(0);
  });
  it("never leaves a partial scroll resting between endpoints", () => {
    expect(selectionScrollTarget(0, 60, 240)).toBe(0);
    expect(selectionScrollTarget(0, 170, 240)).toBe(240);
  });
  it("keeps controls with no overflow at the start", () => {
    expect(selectionScrollTarget(-14, 0, 0)).toBe(0);
  });
});