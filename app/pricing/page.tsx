"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { BillingToggle } from "@/components/pricing/BillingToggle";
import { PricingCard, PricingPlan } from "@/components/pricing/PricingCard";
import { Page, PageHeader } from "@/components/shared/Page";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { Subscription } from "@/types";

const SALES_EMAIL = "contact@ialabtracker.com";

const PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For one person or a small team starting with cold email.",
    monthlyPrice: 49,
    yearlyPrice: 39,
    features: [
      { text: "3 sender email accounts", highlight: true },
      { text: "5,000 emails per month" },
      { text: "Email warmup included" },
      { text: "CSV & Excel import" },
      { text: "Campaign management" },
      { text: "Open & reply tracking" },
      { text: "Analytics dashboard" },
      { text: "Email scheduling" },
      { text: "Email support" },
    ],
  },
  {
    id: "professional",
    name: "Professional",
    description: "For growing teams that need volume, automation and LinkedIn.",
    monthlyPrice: 97,
    yearlyPrice: 77,
    popular: true,
    features: [
      { text: "Unlimited sender emails", highlight: true },
      { text: "50,000 emails per month", highlight: true },
      { text: "Advanced email warmup with AI" },
      { text: "CSV & Excel import" },
      { text: "Campaign management" },
      { text: "Open, reply & click tracking" },
      { text: "Advanced analytics & reports" },
      { text: "LinkedIn outreach integration" },
      { text: "Webhook & N8N automation" },
      { text: "Smart scheduling & sequences" },
      { text: "Lead scoring & classification" },
      { text: "Priority support" },
    ],
  },
];

export default function PricingPage() {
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

  const isCurrent = (plan: PricingPlan) =>
    subscription?.plan === plan.id &&
    subscription.billing_cycle === currentCycle &&
    subscription.status !== "canceled";

  /** There is no checkout, so changing plans goes through an email. */
  const renderAction = (plan: PricingPlan) => {
    const variant = plan.popular ? "default" : "outline";
    if (isGuest) {
      return (
        <Button size="lg" variant={variant} asChild>
          <Link href="/signup">Get started</Link>
        </Button>
      );
    }
    if (loading || isCurrent(plan)) {
      return (
        <Button size="lg" variant={variant} disabled>
          {loading ? "Ask for this plan" : "Your plan"}
        </Button>
      );
    }
    const subject = encodeURIComponent(`${plan.name} plan, billed ${currentCycle}`);
    return (
      <Button size="lg" variant={variant} asChild>
        <a href={`mailto:${SALES_EMAIL}?subject=${subject}`}>Ask for this plan</a>
      </Button>
    );
  };

  return (
    <AppLayout>
      <Page className="max-w-4xl space-y-8">
        <PageHeader
          title="Pricing"
          description="Try it free for 7 days. Change plans or cancel at any time."
        />
        <BillingToggle
          isYearly={currentCycle === "yearly"}
          onToggle={(isYearly) => setCycle(isYearly ? "yearly" : "monthly")}
        />

        <div className="grid items-start gap-5 md:grid-cols-2">
          {PLANS.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              isYearly={currentCycle === "yearly"}
              action={renderAction(plan)}
            />
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          Questions, or need something bigger? Write to{" "}
          <a href={`mailto:${SALES_EMAIL}`} className="font-semibold text-link hover:underline">
            {SALES_EMAIL}
          </a>
        </p>
      </Page>
    </AppLayout>
  );
}
