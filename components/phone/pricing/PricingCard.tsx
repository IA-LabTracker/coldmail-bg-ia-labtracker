"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/phone/ui/button";
import { PlanAction } from "@/hooks/usePlanChoice";
import { cn } from "@/lib/utils";
import type { Subscription } from "@/types";

export interface PricingPlan {
  id: Subscription["plan"];
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: { text: string; highlight?: boolean }[];
  popular?: boolean;
}

interface PricingCardProps {
  plan: PricingPlan;
  isYearly: boolean;
  action: PlanAction;
}

export function PricingCard({ plan, isYearly, action }: PricingCardProps) {
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const savedPerYear = (plan.monthlyPrice - plan.yearlyPrice) * 12;

  return (
    <section
      aria-label={plan.name}
      className={cn(
        "flex flex-col gap-5 rounded-2xl bg-card p-5",
        plan.popular && "ring-2 ring-primary",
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
          <span className="text-base font-normal tracking-normal text-muted-foreground">
            {" "}
            a month
          </span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {isYearly ? `Billed yearly. You save $${savedPerYear} a year.` : "Billed monthly."}
        </p>
      </div>

      <Button
        size="lg"
        variant={plan.popular ? "default" : "outline"}
        disabled={!action.href}
        asChild={!!action.href}
      >
        {action.href ? <a href={action.href}>{action.label}</a> : action.label}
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
