import { useCallback, useRef, useState } from "react";

const MAX_HISTORY = 50;

// Structural equality good enough for our serializable GridState.
function jsonEq<T>(a: T, b: T) {
  if (Object.is(a, b)) return true;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

export function useHistory<T>(initial: T) {
  const [present, setPresent] = useState<T>(initial);
  const pastRef = useRef<T[]>([]);
  const futureRef = useRef<T[]>([]);
  // Snapshot of the last "clean" state (after load / save / reset).
  // `dirty` is derived by comparing `present` to this baseline so that
  // undoing back to the baseline state clears the dirty flag.
  const [baseline, setBaseline] = useState<T>(initial);
  const baselineRef = useRef<T>(initial);
  const [dirty, setDirty] = useState(false);
  const [, force] = useState(0);
  const tick = () => force((n) => n + 1);

  // Commit a new state as a single undoable step.
  const commit = useCallback((next: T | ((prev: T) => T)) => {
    setPresent((prev) => {
      const value = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      if (Object.is(value, prev)) return prev;
      pastRef.current = [...pastRef.current, prev].slice(-MAX_HISTORY);
      futureRef.current = [];
      setDirty(!jsonEq(value, baselineRef.current));
      tick();
      return value;
    });
  }, []);

  // Replace present without recording history (used for in-progress strokes).
  const setWithoutHistory = useCallback((next: T | ((prev: T) => T)) => {
    setPresent((prev) => {
      const value = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      if (Object.is(value, prev)) return prev;
      setDirty(true);
      return value;
    });
  }, []);

  // Snapshot current state into past (call at the start of a stroke).
  const beginStep = useCallback(() => {
    setPresent((prev) => {
      pastRef.current = [...pastRef.current, prev].slice(-MAX_HISTORY);
      futureRef.current = [];
      tick();
      return prev;
    });
  }, []);

  const undo = useCallback(() => {
    setPresent((prev) => {
      const past = pastRef.current;
      if (past.length === 0) return prev;
      const previous = past[past.length - 1];
      pastRef.current = past.slice(0, -1);
      futureRef.current = [...futureRef.current, prev];
      setDirty(!jsonEq(previous, baselineRef.current));
      tick();
      return previous;
    });
  }, []);

  const redo = useCallback(() => {
    setPresent((prev) => {
      const future = futureRef.current;
      if (future.length === 0) return prev;
      const next = future[future.length - 1];
      futureRef.current = future.slice(0, -1);
      pastRef.current = [...pastRef.current, prev].slice(-MAX_HISTORY);
      setDirty(!jsonEq(next, baselineRef.current));
      tick();
      return next;
    });
  }, []);

  // Reset history with a new baseline (no undo across reset).
  const reset = useCallback((value: T) => {
    pastRef.current = [];
    futureRef.current = [];
    baselineRef.current = value;
    setBaseline(value);
    setDirty(false);
    setPresent(value);
    tick();
  }, []);

  // Mark current state as the clean baseline (e.g. after saving).
  const markClean = useCallback(() => {
    setPresent((prev) => {
      baselineRef.current = prev;
      setBaseline(prev);
      setDirty(false);
      return prev;
    });
  }, []);

  return {
    state: present,
    commit,
    setWithoutHistory,
    beginStep,
    undo,
    redo,
    reset,
    markClean,
    dirty,
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
  };
}
