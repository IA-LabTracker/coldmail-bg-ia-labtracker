"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { Subscription } from "@/types";

export const SALES_EMAIL = "contact@ialabtracker.com";

export interface PlanAction {
  label: string;
  /** Missing while the button has nothing to do. */
  href?: string;
}

/** The billing cycle on the pricing screen, and what the button of each plan does. */
export function usePlanChoice() {
  const { user, isGuest } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  /** Null until the person picks one. Until then it follows their plan. */
  const [cycle, setCycle] = useState<Subscription["billing_cycle"] | null>(null);
  const currentCycle = cycle ?? subscription?.billing_cycle ?? "monthly";

  useEffect(() => {
    if (!user) return;
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setSubscription(data);
        setLoading(false);
      });
  }, [user]);

  /** There is no checkout, so changing plans goes through an email. */
  const actionFor = (plan: { id: Subscription["plan"]; name: string }): PlanAction => {
    if (isGuest || !user) return { label: "Get started", href: "/signup" };
    if (loading) return { label: "Ask for this plan" };

    const isCurrent =
      subscription?.plan === plan.id &&
      subscription.billing_cycle === currentCycle &&
      subscription.status !== "canceled";
    if (isCurrent) return { label: "Your plan" };

    const subject = encodeURIComponent(`${plan.name} plan, billed ${currentCycle}`);
    return { label: "Ask for this plan", href: `mailto:${SALES_EMAIL}?subject=${subject}` };
  };

  return {
    isYearly: currentCycle === "yearly",
    setIsYearly: (isYearly: boolean) => setCycle(isYearly ? "yearly" : "monthly"),
    actionFor,
  };
}
