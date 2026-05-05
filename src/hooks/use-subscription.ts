import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";
import { getMySubscription } from "@/server/subscription.functions";

export interface SubscriptionInfo {
  isPremium: boolean;
  tier: "free" | "premium";
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

const FREE: SubscriptionInfo = {
  isPremium: false,
  tier: "free",
  status: "free",
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
};

export function useSubscription() {
  const { user } = useAuth();
  const [info, setInfo] = useState<SubscriptionInfo>(FREE);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setInfo(FREE);
      return;
    }
    setLoading(true);
    try {
      const { subscription, isPremium } = await getMySubscription({
        data: { environment: getStripeEnvironment() },
      });
      setInfo({
        isPremium,
        tier: (subscription?.tier as "free" | "premium") ?? "free",
        status: subscription?.status ?? "free",
        currentPeriodEnd: subscription?.current_period_end ?? null,
        cancelAtPeriodEnd: subscription?.cancel_at_period_end ?? false,
      });
    } catch (e) {
      console.error("Failed to load subscription", e);
      setInfo(FREE);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Realtime: refetch on any change to this user's subscriptions
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`subscriptions:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "subscriptions", filter: `user_id=eq.${user.id}` },
        () => void refresh(),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user, refresh]);

  return { ...info, loading, refresh };
}
