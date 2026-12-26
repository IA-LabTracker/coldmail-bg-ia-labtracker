"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { SenderEmail } from "@/types";
import { EmptyTable } from "@/components/phone/shared/EmptyTable";
import { MetricStrip } from "@/components/phone/shared/MetricStrip";
import { Panel } from "@/components/phone/shared/Page";
import { RowsSkeleton } from "@/components/phone/shared/ScreenSkeleton";
import { useSenderEmails } from "@/hooks/useSenderEmails";
import { computeWarmupProgress, useSenderWarmups } from "@/hooks/useSenderWarmups";
import { WarmupRow } from "@/components/phone/campaigns/WarmupRow";
import { WarmupSettingsDialog } from "@/components/phone/campaigns/WarmupSettingsDialog";

export function WarmupTab() {
  const { senderEmails, loading: loadingSenders } = useSenderEmails();
  const {
    warmups,
    warmupsBySenderId,
    stats,
    loading: loadingWarmups,
    setEnabled,
    updateSettings,
    resetProgress,
    markToppedOut,
  } = useSenderWarmups(24, "en");
  const [settingsFor, setSettingsFor] = useState<string | null>(null);

  // Fire toast when a warm-up reaches daily_limit for the first time.
  // Idempotent via topped_out_at in DB. First mount silently backfills
  // already-topped senders (no toast) to avoid a flood on feature rollout.
  const didInitialScan = useRef(false);
  useEffect(() => {
    if (loadingSenders || loadingWarmups) return;
    if (warmups.length === 0) return;

    for (const w of warmups) {
      if (!w.enabled || w.topped_out_at) continue;
      const progress = computeWarmupProgress(w);
      if (!progress.atTarget) continue;

      const sender = senderEmails.find((s) => s.id === w.sender_email_id);
      markToppedOut(w.sender_email_id);

      if (didInitialScan.current && sender) {
        toast.success(`${sender.email_address} reached its target of ${w.daily_limit} a day.`, {
          duration: 6000,
        });
      }
    }

    didInitialScan.current = true;
  }, [warmups, senderEmails, loadingSenders, loadingWarmups, markToppedOut]);

  const activeSenders = useMemo(
    () => senderEmails.filter((s) => s.status !== "suspended"),
    [senderEmails],
  );

  const { activeCount, totalWarmupToday, totalWarmupSent } = useMemo(() => {
    let activeCount = 0;
    let totalWarmupToday = 0;
    let totalWarmupSent = 0;
    for (const sender of activeSenders) {
      const w = warmupsBySenderId.get(sender.id);
      const sent = stats[sender.id]?.warmupSentToday ?? 0;
      totalWarmupSent += sent;
      if (w?.enabled) {
        activeCount++;
        totalWarmupToday += computeWarmupProgress(w).todayVolume;
      } else {
        // It sends nothing else today, so what it sent before the pause is its whole share.
        totalWarmupToday += sent;
      }
    }
    return { activeCount, totalWarmupToday, totalWarmupSent };
  }, [activeSenders, warmupsBySenderId, stats]);

  const settingsSender: SenderEmail | null = settingsFor
    ? (activeSenders.find((s) => s.id === settingsFor) ?? null)
    : null;
  const settingsWarmup = settingsFor ? (warmupsBySenderId.get(settingsFor) ?? null) : null;

  if (loadingSenders || loadingWarmups) return <RowsSkeleton rows={4} />;

  if (activeSenders.length === 0) {
    return (
      <EmptyTable
        icon={Mail}
        title="No mailboxes yet"
        description="Warm-up runs per mailbox. Add one in Sender Emails."
      />
    );
  }

  return (
    <>
      <MetricStrip
        className="mb-6 grid-cols-2 sm:max-w-sm"
        metrics={[
          { label: "Warming up", value: `${activeCount} of ${activeSenders.length}` },
          { label: "Sent today", value: `${totalWarmupSent} of ${totalWarmupToday}` },
        ]}
      />

      <Panel className="">
        {activeSenders.map((sender) => {
          const warmup = warmupsBySenderId.get(sender.id) ?? null;
          return (
            <WarmupRow
              key={sender.id}
              sender={sender}
              warmup={warmup}
              progress={warmup ? computeWarmupProgress(warmup) : null}
              stats={stats[sender.id] ?? null}
              onToggle={(enabled) => setEnabled(sender.id, enabled)}
              onOpenSettings={() => setSettingsFor(sender.id)}
              onReset={() => resetProgress(sender.id)}
            />
          );
        })}
      </Panel>

      <WarmupSettingsDialog
        open={!!settingsFor}
        onOpenChange={(open) => !open && setSettingsFor(null)}
        senderLabel={settingsSender?.email_address ?? ""}
        warmup={settingsWarmup}
        onSave={async (values) => {
          if (settingsFor) await updateSettings(settingsFor, values);
        }}
      />
    </>
  );
}
