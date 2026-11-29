import { useMemo, useRef, useSyncExternalStore } from "react";
import { HistoryStore, historyEqual, type HistoryContext } from "@/lib/history-store";

export function useHistory<T, C = undefined>(initial: T, context?: HistoryContext<C>) {
  const contextRef = useRef(context);
  contextRef.current = context;
  const storeRef = useRef<HistoryStore<T, C> | null>(null);
  if (!storeRef.current) {
    storeRef.current = new HistoryStore(initial, context ? {
      capture: () => {
        const current = contextRef.current;
        if (!current) throw new Error("Missing history context");
        return current.capture();
      },
      restore: (value) => contextRef.current?.restore(value),
    } : undefined);
  }
  const store = storeRef.current;
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const dirty = useMemo(() => !historyEqual(snapshot.state, snapshot.baseline), [snapshot.state, snapshot.baseline]);
  return {
    state: snapshot.state,
    dirty,
    canUndo: snapshot.canUndo,
    canRedo: snapshot.canRedo,
    commit: store.commit,
    setWithoutHistory: store.setWithoutHistory,
    beginStep: store.beginStep,
    endStep: store.endStep,
    recordExternalStep: store.recordExternalStep,
    undo: store.undo,
    redo: store.redo,
    reset: store.reset,
    markClean: store.markClean,
    getState: store.getState,
    getPastLength: store.getPastLength,
    getFutureLength: store.getFutureLength,
    getChangeId: store.getChangeId,
  };
}
