import { describe, expect, it } from "bun:test";
import { createColorLongPress } from "./color-long-press";

// Replace only this controller's timer to exercise the hold threshold without sleeping.
function withTimer(check) {
  const originalSet = globalThis.setTimeout;
  const originalClear = globalThis.clearTimeout;
  let pending;
  globalThis.setTimeout = (fn, delay) => { pending = { fn, delay }; return 1; };
  globalThis.clearTimeout = () => { pending = undefined; };
  try { check(() => { const task = pending; pending = undefined; task?.fn(); }, () => pending?.delay); }
  finally { globalThis.setTimeout = originalSet; globalThis.clearTimeout = originalClear; }
}

describe("phone color hold", () => {
  it("requests confirmation after a hold and suppresses the release click", () => withTimer((fire, delay) => {
    let requests = 0;
    const press = createColorLongPress(() => requests++);
    press.start(10, 20);
    expect(delay()).toBe(500);
    expect(requests).toBe(0);
    fire();
    press.cancel();
    expect(requests).toBe(1);
    expect(press.consumeClick()).toBe(true);
    expect(press.consumeClick()).toBe(false);
  }));
  it("leaves a normal tap available for color selection", () => withTimer((fire) => {
    let requests = 0;
    const press = createColorLongPress(() => requests++);
    press.start(0, 0); press.cancel(); fire();
    expect(requests).toBe(0);
    expect(press.consumeClick()).toBe(false);
  }));
  it("cancels removal when the finger scrolls", () => withTimer((fire) => {
    let requests = 0;
    const press = createColorLongPress(() => requests++);
    press.start(10, 20); press.move(22, 20); fire();
    expect(requests).toBe(0);
  }));
  it("cancels an already-ready hold when the finger starts scrolling", () => withTimer((fire) => {
    const press = createColorLongPress(() => {});
    press.start(10, 20); fire();
    expect(press.move(30, 20)).toBe(true);
    expect(press.consumeClick()).toBe(false);
  }));
  it("allows small finger jitter and cancels interrupted gestures", () => withTimer((fire) => {
    let requests = 0;
    const press = createColorLongPress(() => requests++);
    press.start(10, 20); press.move(12, 22); fire();
    expect(requests).toBe(1);
    press.start(10, 20); press.cancel(); fire();
    expect(requests).toBe(1);
    expect(press.consumeClick()).toBe(false);
  }));
});