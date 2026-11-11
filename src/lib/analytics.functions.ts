import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { USAGE_EVENTS } from "./analytics-events";

const eventSchema = z.object({
  event: z.enum(USAGE_EVENTS),
  detail: z.string().max(100).optional(),
});

const inputSchema = z.object({
  events: z.array(eventSchema).max(50),
});

// Public (unauthenticated) but strictly validated: event names come from a
// fixed allowlist, batches are capped, and inserts go through the service
// role into a table with no public read access.
export const trackUsageEvents = createServerFn({ method: "POST" })
  .inputValidator((data) => inputSchema.parse(data))
  .handler(async ({ data }) => {
    if (data.events.length === 0) return { ok: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const rows = data.events.map((e) => ({
      event: e.event,
      detail: e.detail ?? null,
    }));
    const { error } = await supabaseAdmin.from("usage_events").insert(rows);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
