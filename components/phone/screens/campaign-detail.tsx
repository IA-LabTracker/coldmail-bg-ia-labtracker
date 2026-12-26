"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AppLayout } from "@/components/phone/AppLayout";
import { LeadBrowser } from "@/components/phone/leads/LeadBrowser";
import { BackLink } from "@/components/phone/shared/BackLink";
import { ErrorMessage } from "@/components/phone/shared/ErrorMessage";
import { MetricStrip } from "@/components/phone/shared/MetricStrip";
import { Page, PageHeader } from "@/components/phone/shared/Page";
import { RowsSkeleton } from "@/components/phone/shared/ScreenSkeleton";
import { useAuth } from "@/contexts/AuthContext";
import { computeLeadStats, inCampaign, percent } from "@/lib/leadStats";
import { supabase } from "@/lib/supabase";
import type { Email } from "@/types";

export default function CampaignDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const campaignName = decodeURIComponent(params.name as string);

  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmails = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await inCampaign(
        supabase.from("emails").select("*").eq("user_id", user.id),
        campaignName,
      ).order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setEmails(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load the campaign");
    } finally {
      setLoading(false);
    }
  }, [user, campaignName]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  const stats = useMemo(() => computeLeadStats(emails), [emails]);
  const companyCount = useMemo(
    () => new Set(emails.map((email) => email.company).filter(Boolean)).size,
    [emails],
  );

  return (
    <AppLayout>
      <Page className="max-w-6xl">
        <div className="space-y-1">
          <BackLink href="/campaigns">Campaigns</BackLink>
          <PageHeader title={campaignName} />
        </div>

        {error && <ErrorMessage message={error} />}

        {/* A refresh keeps the list, and with it the search and the filters. */}
        {loading && emails.length === 0 ? (
          <RowsSkeleton />
        ) : (
          <>
            <MetricStrip
              className="grid-cols-3 sm:grid-cols-6"
              metrics={[
                { label: "Leads", value: stats.total },
                { label: "Companies", value: companyCount },
                { label: "Emailed", value: stats.sent },
                { label: "Opened", value: `${percent(stats.opened, stats.sent)}%` },
                { label: "Replied", value: `${percent(stats.replied, stats.sent)}%` },
                { label: "Hot leads", value: stats.hot },
              ]}
            />
            <LeadBrowser
              emails={emails}
              setEmails={setEmails}
              onRefresh={fetchEmails}
              onError={setError}
              emptyDescription="Import leads into this campaign and they show up here."
            />
          </>
        )}
      </Page>
    </AppLayout>
  );
}
