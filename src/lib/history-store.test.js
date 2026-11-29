import { describe, expect, it } from "bun:test";
import { HistoryStore, MAX_HISTORY, historyEqual } from "./history-store";

describe("sequential editor undo", () => {
  it("undoes and redoes every separate stroke in exact order, even without rendering between calls", () => {
    const history = new HistoryStore([]);
    for (let i = 1; i <= 6; i++) {
      history.beginStep();
      history.setWithoutHistory((cells) => [...cells, i]);
      history.endStep();
    }
    expect(history.getPastLength()).toBe(6);
    for (let i = 5; i >= 0; i--) {
      history.undo();
      expect(history.getState()).toEqual(Array.from({ length: i }, (_, n) => n + 1));
    }
    for (let i = 1; i <= 6; i++) {
      history.redo();
      expect(history.getState()).toEqual(Array.from({ length: i }, (_, n) => n + 1));
    }
  });

  it("groups multiple cells in one brush gesture, not several gestures", () => {
    const history = new HistoryStore([]);
    history.beginStep();
    for (let i = 1; i <= 4; i++) history.setWithoutHistory((cells) => [...cells, i]);
    history.endStep();
    history.beginStep();
    history.setWithoutHistory((cells) => [...cells, 5]);
    history.endStep();
    history.undo();
    expect(history.getState()).toEqual([1, 2, 3, 4]);
    history.undo();
    expect(history.getState()).toEqual([]);
  });

  it("does not insert a dead step for painting an unchanged cell or a no-op fill", () => {
    const history = new HistoryStore({ cells: [] });
    history.commit({ cells: [1] });
    history.beginStep();
    history.setWithoutHistory((state) => state);
    history.endStep();
    history.commit({ cells: [1] });
    expect(history.getPastLength()).toBe(1);
    history.undo();
    expect(history.getState()).toEqual({ cells: [] });
  });

  it("keeps redo after a gesture with no net change", () => {
    const history = new HistoryStore(0);
    history.commit(1);
    history.undo();
    history.beginStep();
    history.setWithoutHistory(2);
    history.setWithoutHistory(0);
    history.endStep();
    expect(history.getPastLength()).toBe(0);
    history.redo();
    expect(history.getState()).toBe(1);
  });

  it("runs each functional update once and does not mutate history during snapshot reads", () => {
    const history = new HistoryStore(0);
    let calls = 0;
    history.commit((value) => { calls++; return value + 1; });
    for (let i = 0; i < 10; i++) history.getSnapshot();
    expect(calls).toBe(1);
    expect(history.getPastLength()).toBe(1);
    history.undo();
    expect(history.getState()).toBe(0);
  });

  it("interleaves paint, palette recolouring, a guideline and background edits in one timeline", () => {
    let appearance = { palette: ["red", "blue"], bg: "white" };
    const history = new HistoryStore({ colors: [], lines: [] }, {
      capture: () => structuredClone(appearance),
      restore: (value) => { appearance = value; },
    });
    const states = [];
    const remember = () => states.push({ chart: structuredClone(history.getState()), appearance: structuredClone(appearance) });
    remember();
    history.commit({ colors: ["red"], lines: [] });
    remember();
    history.recordExternalStep();
    appearance.palette = ["green", "blue"];
    history.setWithoutHistory((state) => ({ ...state, colors: ["green"] }));
    remember();
    history.commit((state) => ({ ...state, lines: ["dashed"] }));
    remember();
    history.recordExternalStep();
    appearance.bg = "yellow";
    remember();
    for (let i = 3; i >= 0; i--) {
      history.undo();
      expect({ chart: history.getState(), appearance }).toEqual(states[i]);
    }
    for (let i = 1; i <= 4; i++) {
      history.redo();
      expect({ chart: history.getState(), appearance }).toEqual(states[i]);
    }
  });

  it("clears both chart and colour redo when a new edit follows undo", () => {
    let bg = "white";
    const history = new HistoryStore(0, { capture: () => bg, restore: (value) => { bg = value; } });
    history.commit(1);
    history.recordExternalStep();
    bg = "red";
    history.undo();
    history.undo();
    history.commit(2);
    history.redo();
    expect(history.getState()).toBe(2);
    expect(bg).toBe("white");
    expect(history.getFutureLength()).toBe(0);
  });

  it("uses monotonic action IDs, not capped history depth, to detect intervening edits", () => {
    const history = new HistoryStore(0);
    for (let i = 1; i <= 60; i++) history.commit(i);
    const before = history.getChangeId();
    history.commit(61);
    expect(history.getChangeId()).toBeGreaterThan(before);
    expect(history.getPastLength()).toBe(MAX_HISTORY);
    for (let i = 60; i >= 11; i--) {
      history.undo();
      expect(history.getState()).toBe(i);
    }
    expect(history.getPastLength()).toBe(0);
  });

  it("resets all chart and external undo/redo entries on pattern load", () => {
    let bg = "white";
    const history = new HistoryStore(0, { capture: () => bg, restore: (value) => { bg = value; } });
    history.commit(1);
    history.recordExternalStep();
    bg = "red";
    history.undo();
    history.reset(10);
    history.undo();
    history.redo();
    expect(history.getState()).toBe(10);
    expect(history.getPastLength()).toBe(0);
    expect(history.getFutureLength()).toBe(0);
    expect(historyEqual(history.getState(), history.getSnapshot().baseline)).toBe(true);
  });

  it("restores selection, symbols and dimensions together with the chart", () => {
    const original = { colors: [["red"]], symbols: [["p-dot"]], selection: null, lines: [] };
    const history = new HistoryStore(original);
    history.beginStep();
    history.setWithoutHistory((state) => ({ ...state, selection: { r0: 0, c0: 0, r1: 0, c1: 0 } }));
    history.commit({ colors: [[null, "red"]], symbols: [[null, "p-dot"]], selection: { r0: 0, c0: 1, r1: 0, c1: 1 }, lines: [] });
    history.undo();
    expect(history.getState()).toEqual(original);
    history.redo();
    expect(history.getState().colors).toEqual([[null, "red"]]);
    expect(history.getState().symbols).toEqual([[null, "p-dot"]]);
    expect(history.getState().selection.c0).toBe(1);
  });
});