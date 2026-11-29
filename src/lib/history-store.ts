export const MAX_HISTORY = 50;

export function historyEqual<T>(a: T, b: T): boolean {
  return Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b);
}

export interface HistoryContext<C> {
  capture: () => C;
  restore: (context: C) => void;
}

type Entry<T, C> = { state: T; context: C | undefined };
type Update<T> = T | ((previous: T) => T);

// All history mutations happen outside React state updaters. React may replay
// an updater; replaying a stack mutation would consume or duplicate steps.
export class HistoryStore<T, C = undefined> {
  private past: Entry<T, C>[] = [];
  private future: Entry<T, C>[] = [];
  private step: { entry: Entry<T, C>; recorded: boolean; future: Entry<T, C>[] } | null = null;
  private listeners = new Set<() => void>();
  private changeId = 0;
  private snapshot: { state: T; baseline: T; canUndo: boolean; canRedo: boolean };

  constructor(initial: T, private context?: HistoryContext<C>) {
    this.snapshot = { state: initial, baseline: initial, canUndo: false, canRedo: false };
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  getSnapshot = () => this.snapshot;
  getState = () => this.snapshot.state;
  getPastLength = () => this.past.length;
  getFutureLength = () => this.future.length;
  getChangeId = () => this.changeId;

  private capture(): Entry<T, C> {
    return { state: this.snapshot.state, context: this.context?.capture() };
  }
  private publish(state = this.snapshot.state, baseline = this.snapshot.baseline) {
    this.snapshot = { state, baseline, canUndo: this.past.length > 0, canRedo: this.future.length > 0 };
    this.listeners.forEach((listener) => listener());
  }
  private push(entry: Entry<T, C>) {
    this.past = [...this.past, entry].slice(-MAX_HISTORY);
    this.future = [];
    this.changeId++;
  }
  private resolve(next: Update<T>): T {
    return typeof next === 'function' ? (next as (previous: T) => T)(this.snapshot.state) : next;
  }

  commit = (next: Update<T>) => {
    const value = this.resolve(next);
    if (historyEqual(value, this.snapshot.state)) return;
    if (this.step) {
      if (!this.step.recorded) this.push(this.step.entry);
      this.step = null;
    } else {
      this.push(this.capture());
    }
    this.publish(value);
  };

  setWithoutHistory = (next: Update<T>) => {
    const value = this.resolve(next);
    if (Object.is(value, this.snapshot.state)) return;
    // Only compare content at the first change, not on every painted cell.
    if (this.step && !this.step.recorded) {
      if (historyEqual(value, this.snapshot.state)) return;
      this.push(this.step.entry);
      this.step.recorded = true;
    }
    this.publish(value);
  };

  beginStep = () => {
    this.endStep();
    this.step = { entry: this.capture(), recorded: false, future: this.future };
  };
  endStep = () => {
    const step = this.step;
    this.step = null;
    if (step?.recorded && historyEqual(step.entry.state, this.snapshot.state)) {
      this.past = this.past.slice(0, -1);
      this.future = step.future;
      this.publish();
    }
  };

  // Palette/background edits use the very same timeline as chart gestures.
  recordExternalStep = () => {
    this.endStep();
    this.push(this.capture());
    this.publish();
  };

  undo = () => {
    this.endStep();
    const entry = this.past.at(-1);
    if (!entry) return;
    this.past = this.past.slice(0, -1);
    this.future = [...this.future, this.capture()];
    this.changeId++;
    if (entry.context !== undefined) this.context?.restore(entry.context);
    this.publish(entry.state);
  };
  redo = () => {
    this.endStep();
    const entry = this.future.at(-1);
    if (!entry) return;
    this.future = this.future.slice(0, -1);
    this.past = [...this.past, this.capture()].slice(-MAX_HISTORY);
    this.changeId++;
    if (entry.context !== undefined) this.context?.restore(entry.context);
    this.publish(entry.state);
  };
  reset = (value: T) => {
    this.step = null;
    this.past = [];
    this.future = [];
    this.changeId++;
    this.publish(value, value);
  };
  markClean = () => this.publish(this.snapshot.state, this.snapshot.state);
}