"use client";

import { AppLayout } from "@/components/phone/AppLayout";
import { BillingToggle } from "@/components/phone/pricing/BillingToggle";
import { PricingCard, PricingPlan } from "@/components/phone/pricing/PricingCard";
import { Page, PageHeader } from "@/components/phone/shared/Page";
import { SALES_EMAIL, usePlanChoice } from "@/hooks/usePlanChoice";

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
  const { isYearly, setIsYearly, actionFor } = usePlanChoice();

  return (
    <AppLayout>
      <Page className="max-w-4xl space-y-8">
        <PageHeader
          title="Pricing"
          description="Try it free for 7 days. Change plans or cancel at any time."
        />
        <BillingToggle isYearly={isYearly} onToggle={setIsYearly} />

        <div className="grid items-start gap-5 md:grid-cols-2">
          {PLANS.map((plan) => (
            <PricingCard key={plan.id} plan={plan} isYearly={isYearly} action={actionFor(plan)} />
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
