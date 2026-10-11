// Anonymous usage analytics. Events are queued in the browser and flushed in
// small batches to keep network chatter negligible. No user identity is ever
// attached — just an event name and an optional short detail string.

import { trackUsageEvents } from "./analytics.functions";

export const USAGE_EVENTS = [
  // Tools
  "tool_select",
  // Editor actions
  "canvas_resize",
  "export",
  "pattern_save",
  // Features
  "quick_tour_open",
  "quick_tour_complete",
  "grading_open",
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
  if (queue.length === 0) return;
  const batch = queue.splice(0, MAX_BATCH);
  // Fire-and-forget via keepalive fetch to the server function endpoint.
  // trackUsageEvents is a POST createServerFn; we replicate its wire format.
  try {
    fetch("/_serverFn/src_lib_analytics-functions_ts--trackUsageEvents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: { events: batch } }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}

let unloadListenerAttached = false;

/**
 * Queue an anonymous usage event. Safe to call anywhere in the browser;
 * no-ops during SSR.
 */
export function track(event: UsageEvent, detail?: string) {
  if (typeof window === "undefined") return;
  queue.push({ event, detail: detail?.slice(0, 100) });
  if (queue.length >= MAX_BATCH) {
    void flush();
    return;
  }
  scheduleFlush();
  if (!unloadListenerAttached) {
    unloadListenerAttached = true;
    window.addEventListener("pagehide", flushOnUnload);
  }
}
