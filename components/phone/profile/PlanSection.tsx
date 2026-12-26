import Link from "next/link";
import { Subscription } from "@/types";
import { DetailRows } from "@/components/phone/profile/DetailRows";
import { Panel, Section } from "@/components/phone/shared/Page";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { Button } from "@/components/phone/ui/button";
import { Status, humanize } from "@/lib/statusTone";
import { formatDate } from "@/components/phone/profile/utils";

const PLAN_STATUS: Record<string, Status> = {
  active: { label: "Active", tone: "good" },
  trialing: { label: "Trial", tone: "info" },
  canceled: { label: "Canceled", tone: "bad" },
  past_due: { label: "Past due", tone: "bad" },
};

export function PlanSection({ subscription }: { subscription: Subscription | null }) {
  const link = (
    <Link
      href="/pricing"
      className="relative font-semibold text-link after:absolute after:-inset-3.5 after:content-[''] hover:underline"
    >
      {subscription ? "Change plan" : "See plans"}
    </Link>
  );

  if (!subscription) {
    return (
      <Section title="Plan">
        <Panel>
          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="font-semibold">No active plan</p>
              <p className="text-sm text-muted-foreground">Start with a 7-day free trial.</p>
            </div>
            <Button size="sm" asChild>
              <Link href="/pricing">See plans</Link>
            </Button>
          </div>
        </Panel>
      </Section>
    );
  }

  const status = PLAN_STATUS[subscription.status] ?? {
    label: humanize(subscription.status),
    tone: "idle",
  };

  return (
    <Section title="Plan" aside={link}>
      <DetailRows
        rows={[
          { label: "Plan", value: humanize(subscription.plan) },
          { label: "Status", value: <StatusDot {...status} className="text-sm" /> },
          { label: "Billed", value: humanize(subscription.billing_cycle) },
          { label: "Period start", value: formatDate(subscription.current_period_start) },
          { label: "Period end", value: formatDate(subscription.current_period_end) },
          { label: "Renews by itself", value: subscription.cancel_at_period_end ? "No" : "Yes" },
        ]}
      />
    </Section>
  );
}
