import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Response("Forbidden", { status: 403 });
}

export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: !!data };
  });

// Use JSON-serializable shapes so TanStack Start accepts these across the RPC boundary.
type JsonValue = string | number | boolean | null | { [k: string]: JsonValue } | JsonValue[];

export interface AdminPattern {
  id: string;
  name: string;
  user_id: string;
  user_email: string | null;
  created_at: string;
  updated_at: string;
  config: JsonValue;
  grid: JsonValue;
  symbols: JsonValue;
  rows: number;
  cols: number;
}

export const listAllPatternsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminPattern[]> => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: patterns, error } = await supabaseAdmin
      .from("patterns")
      .select("id, name, user_id, config, grid, symbols, created_at, updated_at")
      .order("updated_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);

    const userIds = Array.from(new Set((patterns ?? []).map((p) => p.user_id)));
    const emailMap = new Map<string, string | null>();
    for (const uid of userIds) {
      try {
        const { data } = await supabaseAdmin.auth.admin.getUserById(uid);
        emailMap.set(uid, data.user?.email ?? null);
      } catch {
        emailMap.set(uid, null);
      }
    }

    return (patterns ?? []).map((p) => {
      const cfg = p.config as { rows?: number; cols?: number } | null;
      return {
        id: p.id,
        name: p.name,
        user_id: p.user_id,
        user_email: emailMap.get(p.user_id) ?? null,
        created_at: p.created_at,
        updated_at: p.updated_at,
        config: p.config,
        grid: p.grid,
        symbols: p.symbols,
        rows: cfg?.rows ?? 0,
        cols: cfg?.cols ?? 0,
      };
    });
  });

export interface AdminUser {
  id: string;
  email: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  pattern_count: number;
  tier: string;
  status: string;
  current_period_end: string | null;
}

export const listAllUsersAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminUser[]> => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const users: Array<{
      id: string;
      email: string | null;
      created_at: string;
      last_sign_in_at: string | null;
    }> = [];
    let page = 1;
    // Paginate through all users (up to a sensible cap).
    while (page <= 20) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw new Error(error.message);
      for (const u of data.users) {
        users.push({
          id: u.id,
          email: u.email ?? null,
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at ?? null,
        });
      }
      if (data.users.length < 200) break;
      page += 1;
    }

    // Pattern counts.
    const { data: patternRows } = await supabaseAdmin
      .from("patterns")
      .select("user_id");
    const counts = new Map<string, number>();
    for (const r of patternRows ?? []) {
      counts.set(r.user_id, (counts.get(r.user_id) ?? 0) + 1);
    }

    // Subscriptions (latest per user).
    const { data: subs } = await supabaseAdmin
      .from("subscriptions")
      .select("user_id, tier, status, current_period_end, updated_at")
      .order("updated_at", { ascending: false });
    const subMap = new Map<string, { tier: string; status: string; current_period_end: string | null }>();
    for (const s of subs ?? []) {
      if (!subMap.has(s.user_id)) {
        subMap.set(s.user_id, {
          tier: s.tier,
          status: s.status,
          current_period_end: s.current_period_end,
        });
      }
    }

    return users.map((u) => {
      const sub = subMap.get(u.id);
      return {
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at,
        pattern_count: counts.get(u.id) ?? 0,
        tier: sub?.tier ?? "free",
        status: sub?.status ?? "free",
        current_period_end: sub?.current_period_end ?? null,
      };
    });
  });

export const getUserPatternsAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, context }): Promise<AdminPattern[]> => {
    await assertAdmin(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: patterns, error } = await supabaseAdmin
      .from("patterns")
      .select("id, name, user_id, config, grid, symbols, created_at, updated_at")
      .eq("user_id", data.userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    const { data: udata } = await supabaseAdmin.auth.admin.getUserById(data.userId);
    const email = udata.user?.email ?? null;
    return (patterns ?? []).map((p) => {
      const cfg = p.config as { rows?: number; cols?: number } | null;
      return {
        id: p.id,
        name: p.name,
        user_id: p.user_id,
        user_email: email,
        created_at: p.created_at,
        updated_at: p.updated_at,
        config: p.config,
        grid: p.grid,
        symbols: p.symbols,
        rows: cfg?.rows ?? 0,
        cols: cfg?.cols ?? 0,
      };
    });
  });
