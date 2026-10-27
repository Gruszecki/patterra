// Anonymous usage analytics. Events are queued in the browser and flushed in
// small batches to keep network chatter negligible. No user identity is ever
// attached — just an event name and an optional short detail string.

import { trackUsageEvents } from "./analytics.functions";

export const USAGE_EVENTS = [
  // Tools
  "tool_select",
  // In-tool actions (detail = action id, e.g. flip_h, guideline_solid)
  "action",
  // Editor actions
  "canvas_resize",
  "export",
  "pattern_save",
  // Features
  "quick_tour_open",
  "quick_tour_complete",
  "grading_open",
  "preview_open",
  "template_open",
  "template_create",
  "stitch_fiddle_import",
  "contact_open",
  "auth_signin",
  "auth_signup",
] as const;

export type UsageEvent = (typeof USAGE_EVENTS)[number];

const FLUSH_INTERVAL_MS = 10_000;
const MAX_BATCH = 50;

interface QueuedEvent {
  event: UsageEvent;
  detail?: string;
}

let queue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;

function scheduleFlush() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    void flush();
  }, FLUSH_INTERVAL_MS);
}

async function flush() {
  if (flushing || queue.length === 0) return;
  flushing = true;
  const batch = queue.splice(0, MAX_BATCH);
  try {
    await trackUsageEvents({ data: { events: batch } });
  } catch {
    // Analytics must never break the app; drop failed batches silently.
  } finally {
    flushing = false;
    if (queue.length > 0) scheduleFlush();
  }
}

function flushOnUnload() {
  // Best-effort flush on page leave / tab hide; failures are silently dropped.
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  void flush();
}

// Per-key throttle so repeated actions (arrow-key moves, drags) cost one
// event per window instead of one per keystroke.
const lastAt = new Map<string, number>();

let unloadListenerAttached = false;

/**
 * Queue an anonymous usage event. Safe to call anywhere in the browser;
 * no-ops during SSR.
 */
export function track(event: UsageEvent, detail?: string, throttleMs = 0) {
  if (typeof window === "undefined") return;
  if (throttleMs > 0) {
    const key = `${event}:${detail ?? ""}`;
    const now = Date.now();
    const prev = lastAt.get(key) ?? 0;
    if (now - prev < throttleMs) return;
    lastAt.set(key, now);
  }
  queue.push({ event, detail: detail?.slice(0, 100) });
  if (queue.length >= MAX_BATCH) {
    void flush();
    return;
  }
  scheduleFlush();
  if (!unloadListenerAttached) {
    unloadListenerAttached = true;
    window.addEventListener("pagehide", flushOnUnload);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushOnUnload();
    });
  }
}
