import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tokenSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const validateUnsubscribeToken = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => tokenSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: tokenRecord, error } = await supabaseAdmin
      .from("email_unsubscribe_tokens")
      .select("token, used_at")
      .eq("token", data.token)
      .maybeSingle();

    if (error || !tokenRecord) {
      return { valid: false, reason: "invalid" as const };
    }

    if (tokenRecord.used_at) {
      return { valid: false, reason: "already_unsubscribed" as const };
    }

    return { valid: true, reason: null };
  });
