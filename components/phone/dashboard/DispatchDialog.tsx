"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PlatformIndicator } from "@/components/phone/sender-emails/PlatformIndicator";
import { Button } from "@/components/phone/ui/button";
import { Checkbox } from "@/components/phone/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/phone/ui/dialog";
import { Input } from "@/components/phone/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { Switch } from "@/components/phone/ui/switch";
import { useRecipients } from "@/hooks/useRecipients";
import {
  PlatformSenders,
  assignPlatforms,
  buildDispatches,
  groupSendersByPlatform,
} from "@/lib/dispatch";
import { requireAccount } from "@/lib/guest/store";
import { describeLeftOut } from "@/lib/recipients";
import { supabase } from "@/lib/supabase";
import { Email, SenderEmail } from "@/types";

/** Radix doesn't accept an empty value. */
const AUTOMATIC = "automatic";

interface DispatchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedEmails: Email[];
  senderEmails: SenderEmail[];
  onDispatchComplete: () => void;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** In the format `datetime-local` fields use, which has no time zone. */
function tenMinutesFromNow(): string {
  const date = new Date(Date.now() + 10 * 60_000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function DispatchDialog({
  open,
  onOpenChange,
  selectedEmails,
  senderEmails,
  onDispatchComplete,
}: DispatchDialogProps) {
  /** Mailboxes are in use until turned off. */
  const [disabledIds, setDisabledIds] = useState<Set<string>>(new Set());
  /** Platform by lead id. A lead that isn't here gets one automatically. */
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDisabledIds(new Set());
    setChoices({});
    setIsScheduled(false);
    setScheduleAt("");
  }, [open]);

  const groups = useMemo(() => groupSendersByPlatform(senderEmails), [senderEmails]);
  const groupsInUse = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          senders: group.senders.filter((sender) => !disabledIds.has(sender.id)),
        }))
        .filter((group) => group.senders.length > 0),
    [groups, disabledIds],
  );

  const { leads, reasons, repeatedCount, isReady, failed } = useRecipients(open, selectedEmails);
  const leftOutText = describeLeftOut(reasons);
  const platformsInUse = groupsInUse.map((group) => group.platform);
  const assigned = assignPlatforms(leads, platformsInUse, choices);

  const setSendersInUse = (senders: SenderEmail[], inUse: boolean) => {
    setDisabledIds((current) => {
      const next = new Set(current);
      for (const { id } of senders) {
        if (inUse) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

  const chooseForAll = (platform: string) => {
    setChoices(
      platform === AUTOMATIC ? {} : Object.fromEntries(leads.map((lead) => [lead.id, platform])),
    );
  };

  const handleDispatch = async () => {
    if (!requireAccount() || !isReady) return;
    const withoutCampaign = leads.filter((lead) => !lead.campaign_name?.trim()).length;
    if (withoutCampaign > 0) {
      toast.error(`${plural(withoutCampaign, "lead has", "leads have")} no campaign yet.`);
      return;
    }
    if (!process.env.NEXT_PUBLIC_WEBHOOK_N8N) {
      toast.error("Webhook URL not configured.");
      return;
    }

    let scheduledIso: string | null = null;
    if (isScheduled) {
      const date = new Date(scheduleAt);
      if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
        toast.error("Choose a date and time in the future.");
        return;
      }
      scheduledIso = date.toISOString();
    }

    setLoading(true);
    try {
      const dispatches = buildDispatches(leads, assigned, groupsInUse);
      const first = dispatches[0];
      await axios.post(process.env.NEXT_PUBLIC_WEBHOOK_N8N, {
        dispatches,
        total_leads: leads.length,
        emails: first.emails,
        sender_email: first.sender_email,
        platform: first.platform,
        schedule: isScheduled,
        date: scheduledIso,
      });

      for (const group of dispatches) {
        await supabase
          .from("emails")
          .update({
            sender_email_id: group.sender_email.id as string,
            sender_email: group.sender_email.email_address as string,
            dispatch_platform: group.platform,
          })
          .in(
            "id",
            group.emails.map((lead) => lead.id),
          );
      }

      toast.success(
        dispatches.length > 1
          ? `${plural(leads.length, "lead", "leads")} split between ${dispatches.length} mailboxes`
          : `${plural(leads.length, "lead", "leads")} sent from ${first.sender_email.email_address}`,
      );
      onOpenChange(false);
      onDispatchComplete();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-w-lg flex-col gap-0 overflow-hidden sm:max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Send to {plural(leads.length, "lead", "leads")}</DialogTitle>
          <DialogDescription>
            Leads are split evenly between the mailboxes you leave on.
            {repeatedCount > 0 &&
              ` ${plural(repeatedCount, "repeated address", "repeated addresses")} left out.`}
          </DialogDescription>
          {leftOutText && <p className="text-sm font-medium">{leftOutText}.</p>}
          {failed && (
            <p className="text-sm font-medium text-danger">
              We couldn&apos;t check who opted out. Close this and try again.
            </p>
          )}
        </DialogHeader>

        <div className="-mx-1 mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto px-1 pb-1">
          {groups.length === 0 && (
            <p className="rounded-xl bg-muted p-4 text-sm">
              No mailbox can send yet.{" "}
              <Link href="/sender-emails" className="font-semibold text-link hover:underline">
                Add one in Sender Emails
              </Link>
            </p>
          )}

          {groups.map((group) => (
            <PlatformGroup
              key={group.platform}
              group={group}
              disabledIds={disabledIds}
              leadCount={leads.filter((lead) => assigned.get(lead.id) === group.platform).length}
              onChange={setSendersInUse}
            />
          ))}

          {platformsInUse.length > 1 && (
            <details className="group">
              <summary className="flex h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
                Choose the platform of each lead
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <div className="divide-y divide-border">
                <div className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="text-muted-foreground">Set all to</span>
                  <PlatformSelect
                    label="Platform of every lead"
                    value=""
                    platforms={platformsInUse}
                    onChange={chooseForAll}
                  />
                </div>
                {leads.map((lead) => (
                  <div key={lead.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0 text-sm">
                      <span className="block truncate font-medium">
                        {lead.lead_name || lead.company}
                      </span>
                      <span className="block truncate text-[13px] text-muted-foreground">
                        {lead.email}
                      </span>
                    </span>
                    <PlatformSelect
                      label={`Platform of ${lead.lead_name || lead.email}`}
                      value={choices[lead.id] ?? AUTOMATIC}
                      platforms={platformsInUse}
                      onChange={(platform) =>
                        setChoices((current) => ({ ...current, [lead.id]: platform }))
                      }
                    />
                  </div>
                ))}
              </div>
            </details>
          )}

          <div className="space-y-3">
            <label className="flex h-11 items-center justify-between text-sm font-semibold">
              Send later
              <Switch
                checked={isScheduled}
                disabled={loading}
                onCheckedChange={(checked) => {
                  setIsScheduled(checked);
                  if (checked && !scheduleAt) setScheduleAt(tenMinutesFromNow());
                }}
              />
            </label>
            {isScheduled && (
              <Input
                type="datetime-local"
                aria-label="Date and time to send"
                value={scheduleAt}
                disabled={loading}
                onChange={(event) => setScheduleAt(event.target.value)}
              />
            )}
          </div>
        </div>

        <Button
          className="mt-4 shrink-0"
          onClick={handleDispatch}
          disabled={loading || !isReady || leads.length === 0 || groupsInUse.length === 0}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isScheduled ? "Schedule" : "Send now"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

interface PlatformGroupProps {
  group: PlatformSenders;
  disabledIds: Set<string>;
  leadCount: number;
  onChange: (senders: SenderEmail[], inUse: boolean) => void;
}

function PlatformGroup({ group, disabledIds, leadCount, onChange }: PlatformGroupProps) {
  const { platform, senders } = group;
  const inUseCount = senders.filter((sender) => !disabledIds.has(sender.id)).length;
  const isAllInUse = inUseCount === senders.length;

  return (
    <div>
      <label className="flex h-11 items-center gap-3">
        <Checkbox
          checked={isAllInUse || (inUseCount > 0 && "indeterminate")}
          onCheckedChange={() => onChange(senders, !isAllInUse)}
          aria-label={`All ${platform} mailboxes`}
        />
        <PlatformIndicator platform={platform} size="md" />
        <span className="ml-auto text-[13px] text-muted-foreground">
          {plural(leadCount, "lead", "leads")}
        </span>
      </label>
      <div className="ml-8 divide-y divide-border border-t border-border">
        {senders.map((sender) => (
          <label key={sender.id} className="flex min-h-11 items-center gap-3 py-2">
            <Checkbox
              checked={!disabledIds.has(sender.id)}
              onCheckedChange={(checked) => onChange([sender], checked === true)}
            />
            <span className="min-w-0 flex-1 truncate text-sm">{sender.email_address}</span>
            {sender.daily_limit > 0 && (
              <span className="shrink-0 text-[13px] text-muted-foreground">
                {sender.daily_limit} a day
              </span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

interface PlatformSelectProps {
  label: string;
  value: string;
  platforms: string[];
  onChange: (platform: string) => void;
}

function PlatformSelect({ label, value, platforms, onChange }: PlatformSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-36 shrink-0">
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={AUTOMATIC}>Automatic</SelectItem>
        {platforms.map((platform) => (
          <SelectItem key={platform} value={platform}>
            <PlatformIndicator platform={platform} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
