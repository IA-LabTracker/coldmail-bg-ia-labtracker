"use client";

import { useMemo } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { CampaignSummary } from "@/components/home/CampaignSummary";
import { Deals } from "@/components/home/Deals";
import { Funnel } from "@/components/home/Funnel";
import { InterestedReplies } from "@/components/home/InterestedReplies";
import { TopCompanies } from "@/components/home/TopCompanies";
import { WeeklyChart } from "@/components/home/WeeklyChart";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeads } from "@/hooks/useLeads";
import { useReplies } from "@/hooks/useReplies";
import { carryDemoTo } from "@/lib/guest/store";
import { computeOutreachStats, percent } from "@/lib/outreachStats";

/** Opens on what needs an answer. The numbers come after. */
export default function HomePage() {
  const { emails, loading, error } = useLeads();
  const { replies, loading: repliesLoading, error: repliesError } = useReplies();

  const stats = useMemo(() => computeOutreachStats(emails, new Date()), [emails]);
  const interested = useMemo(
    () => replies.filter((reply) => reply.intent === "positive" && !reply.isArchived),
    [replies],
  );

  if (loading || repliesLoading) {
    return (
      <AppLayout>
        <Page className="space-y-8">
          <Skeleton className="h-11 w-80" />
          <RowsSkeleton rows={3} />
        </Page>
      </AppLayout>
    );
  }

  const hasError = !!(error || repliesError);
  const isEmpty = !hasError && emails.length === 0;

  return (
    <AppLayout>
      <Page className="space-y-9 lg:space-y-12">
        <PageHeader
          title={isEmpty ? "Add your first leads" : headline(interested.length)}
          description={
            isEmpty
              ? "Import a list or describe who you want to reach."
              : `Out of ${replies.length} ${replies.length === 1 ? "reply" : "replies"} so far.`
          }
          actions={
            isEmpty ? (
              <Button asChild>
                <Link href="/import">Import leads</Link>
              </Button>
            ) : (
              interested.length > 0 && (
                <Button asChild className="max-lg:hidden">
                  <Link href="/inbox?show=positive" onClick={() => carryDemoTo("inbox")}>
                    Answer them
                  </Link>
                </Button>
              )
            )
          }
        />

        {hasError && <ErrorMessage message={error || repliesError} />}

        {!isEmpty && !hasError && (
          <>
            <div className="grid gap-9 xl:grid-cols-2 xl:gap-12 [&>*]:min-w-0">
              <InterestedReplies replies={interested} />
              <MetricStrip
                className="xl:order-first xl:col-span-2"
                metrics={[
                  { label: "Sent", value: stats.sent.toLocaleString("en-US") },
                  { label: "Opened", value: percent(stats.opened, stats.sent) },
                  { label: "Replied", value: percent(stats.replied, stats.sent) },
                  { label: "Bounced", value: stats.bounced.toLocaleString("en-US") },
                ]}
              />
              <WeeklyChart weeks={stats.weeks} />
            </div>
            <CampaignSummary campaigns={stats.campaigns} />
            <div className="grid gap-9 xl:grid-cols-2 xl:gap-12 [&>*]:min-w-0">
              <Funnel stats={stats} />
              <TopCompanies companies={stats.companies} />
            </div>
            <Deals />
          </>
        )}
      </Page>
    </AppLayout>
  );
}

function headline(count: number): string {
  if (count === 0) return "No one is waiting for you";
  return count === 1 ? "1 lead wants to hear more" : `${count} leads want to hear more`;
}
