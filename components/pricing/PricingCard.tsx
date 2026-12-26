"use client";

import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export interface PricingPlan {
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: { text: string; highlight?: boolean }[];
  popular?: boolean;
  cta: string;
}

interface PricingCardProps {
  plan: PricingPlan;
  isYearly: boolean;
}

export function PricingCard({ plan, isYearly }: PricingCardProps) {
  const router = useRouter();
  const { isGuest } = useAuth();
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const savedPerYear = (plan.monthlyPrice - plan.yearlyPrice) * 12;

  return (
    <section
      aria-label={plan.name}
      className={cn(
        "flex flex-col gap-5 rounded-2xl bg-card p-5 lg:p-7",
        plan.popular ? "ring-2 ring-primary" : "lg:ring-1 lg:ring-border",
      )}
    >
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">{plan.name}</h2>
          {plan.popular && <span className="text-sm font-semibold text-link">Most popular</span>}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
      </div>

      <div>
        <p className="text-4xl font-bold tracking-[-0.03em]">
          ${price}
          <span className="text-base font-normal tracking-normal text-muted-foreground"> a month</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {isYearly ? `Billed yearly. You save $${savedPerYear} a year.` : "Billed monthly."}
        </p>
      </div>

      <Button
        size="lg"
        variant={plan.popular ? "default" : "outline"}
        onClick={isGuest ? () => router.push("/signup") : undefined}
      >
        {plan.cta}
      </Button>

      <ul className="space-y-2.5">
        {plan.features.map((feature) => (
          <li key={feature.text} className="flex items-start gap-2.5 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-link" />
            <span className={cn(feature.highlight && "font-semibold")}>{feature.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
