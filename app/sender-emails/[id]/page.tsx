"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Email, SenderEmail } from "@/types";
import { AppLayout } from "@/components/AppLayout";
import { LeadBrowser } from "@/components/leads/LeadBrowser";
import { PlatformIndicator } from "@/components/sender-emails/PlatformIndicator";
import { SenderEmailDispatchBar } from "@/components/sender-emails/SenderEmailDispatchBar";
import { BackLink } from "@/components/shared/BackLink";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { StatusDot } from "@/components/shared/StatusDot";
import { useTemplates } from "@/hooks/useTemplates";
import { computeLeadStats, percent } from "@/lib/leadStats";
import { resolveTemplateForSender } from "@/lib/resolveTemplate";
import { senderStatus } from "@/lib/statusTone";

function countSentToday(emails: Email[]): number {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  return emails.filter(
    ({ date_sent }) => date_sent && new Date(date_sent).getTime() >= startOfToday,
  ).length;
}

export default function SenderEmailDetailPage() {
  const params = useParams();
  const senderEmailId = params.id as string;
  const { user } = useAuth();
  const { templates } = useTemplates();

  const [senderEmail, setSenderEmail] = useState<SenderEmail | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      const [seRes, emailsRes] = await Promise.all([
        supabase
          .from("sender_emails")
          .select("*")
          .eq("id", senderEmailId)
          .eq("user_id", user.id)
          .single(),
        supabase
          .from("emails")
          .select("*")
          .eq("user_id", user.id)
          .eq("sender_email_id", senderEmailId)
          .order("created_at", { ascending: false }),
      ]);

      if (seRes.error) throw seRes.error;
      setSenderEmail(seRes.data);
      setEmails(emailsRes.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sender email");
    } finally {
      setLoading(false);
    }
  }, [user, senderEmailId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stats = useMemo(() => computeLeadStats(emails), [emails]);
  const sentToday = useMemo(() => countSentToday(emails), [emails]);
  const template = useMemo(
    () => resolveTemplateForSender(senderEmail?.platform, templates),
    [senderEmail?.platform, templates],
  );

  return (
    <AppLayout>
      <Page className="max-w-6xl">
        <div className="space-y-1">
          <BackLink href="/sender-emails">Sender emails</BackLink>
          <PageHeader
            // Smaller on phones, so that most addresses fit in one line.
            title={
              <span className="text-[22px] lg:text-4xl">
                {senderEmail?.email_address ?? "Mailbox"}
              </span>
            }
            description={
              senderEmail && (
                <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <StatusDot {...senderStatus(senderEmail.status)} />
                  <PlatformIndicator platform={senderEmail.platform} />
                  {senderEmail.display_name && <span>{senderEmail.display_name}</span>}
                  <Link
                    href="/templates"
                    className="relative font-medium text-link after:absolute after:-inset-y-3 after:inset-x-0 after:content-[''] hover:underline"
                  >
                    {template ? `Template: ${template.name}` : "Choose a template"}
                  </Link>
                </span>
              )
            }
          />
        </div>

        {error && <ErrorMessage message={error} />}

        {/* A refresh keeps the list, and with it the search and the filters. */}
        {loading && !senderEmail ? (
          <RowsSkeleton />
        ) : (
          senderEmail && (
            <>
              <MetricStrip
                className="grid-cols-3 sm:grid-cols-6"
                metrics={[
                  { label: "Leads", value: stats.total },
                  {
                    label: "Sent today",
                    value:
                      senderEmail.daily_limit > 0
                        ? `${sentToday} of ${senderEmail.daily_limit}`
                        : sentToday,
                  },
                  { label: "Emailed", value: stats.sent },
                  { label: "Opened", value: `${percent(stats.opened, stats.sent)}%` },
                  { label: "Replied", value: `${percent(stats.replied, stats.sent)}%` },
                  { label: "Bounced", value: `${percent(stats.bounced, stats.sent)}%` },
                ]}
              />
              <LeadBrowser
                emails={emails}
                setEmails={setEmails}
                onRefresh={fetchData}
                onError={setError}
                emptyDescription="Leads show up here once this mailbox emails them."
                renderSelectionBar={(selected, clear) => (
                  <SenderEmailDispatchBar
                    senderEmail={senderEmail}
                    selectedEmails={selected}
                    onClear={clear}
                    onDispatchComplete={fetchData}
                  />
                )}
              />
            </>
          )
        )}
      </Page>
    </AppLayout>
  );
}
