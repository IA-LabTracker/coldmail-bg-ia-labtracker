"use client";

import { SenderEmail, SenderWarmup } from "@/types";
import { RowMenu } from "@/components/shared/RowMenu";
import { StatusDot } from "@/components/shared/StatusDot";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { SenderStats, WarmupProgress } from "@/hooks/useSenderWarmups";
import type { Status } from "@/lib/statusTone";
import { cn } from "@/lib/utils";
import { WARMUP_LIMITS, classifyDailyLimit } from "@/lib/warmupRecommendations";

interface WarmupRowProps {
  sender: SenderEmail;
  warmup: SenderWarmup | null;
  progress: WarmupProgress | null;
  stats: SenderStats | null;
  onToggle: (enabled: boolean) => void;
  onOpenSettings: () => void;
  onReset: () => void;
}

/** Fewer sends than this say nothing about the bounce rate. */
const MIN_BOUNCE_SAMPLE = 10;

function warmupStatus(warmup: SenderWarmup | null, progress: WarmupProgress | null): Status {
  if (!warmup?.enabled) {
    return warmup?.auto_paused_reason
      ? { label: "Paused by bounces", tone: "bad" }
      : { label: "Off", tone: "idle" };
  }
  if (progress?.isRestDay) return { label: "Rest day", tone: "idle" };
  if (progress?.atTarget) return { label: "At target", tone: "good" };
  return { label: progress?.currentDay ? `Day ${progress.currentDay}` : "On", tone: "good" };
}

export function WarmupRow({
  sender,
  warmup,
  progress,
  stats,
  onToggle,
  onOpenSettings,
  onReset,
}: WarmupRowProps) {
  const enabled = warmup?.enabled ?? false;
  const startVolume = warmup?.start_volume ?? 5;
  const increment = warmup?.increment_per_day ?? 1;
  const dailyLimit = warmup?.daily_limit ?? WARMUP_LIMITS.OPTIMAL;
  const businessOnly = warmup?.business_days_only ?? true;
  const totalLimit = sender.daily_limit > 0 ? sender.daily_limit : dailyLimit;

  const risk = classifyDailyLimit(dailyLimit);
  const isRisky = risk.level === "risky" || risk.level === "very_risky";

  const bounceRate = stats?.bounceRatePct ?? 0;
  const bounceSample = stats?.sentInWindow ?? 0;
  const bounceLimit = warmup?.bounce_threshold_pct;
  const isOverBounceLimit =
    bounceLimit != null && bounceSample >= MIN_BOUNCE_SAMPLE && bounceRate > bounceLimit;

  const atTarget = enabled && progress?.atTarget;
  const plan = [
    !enabled && `starts at ${startVolume}`,
    !atTarget && `+${increment} a day`,
    atTarget ? `${dailyLimit} a day` : `up to ${dailyLimit}`,
    businessOnly && "business days only",
  ].filter(Boolean);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-4 py-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-x-8">
      <div className="min-w-0 space-y-1">
        <p className="truncate text-base font-semibold lg:text-sm">
          {sender.email_address}
          {sender.is_default && (
            <span className="font-normal text-muted-foreground"> (default)</span>
          )}
        </p>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <StatusDot {...warmupStatus(warmup, progress)} />
          {isRisky && <StatusDot tone="warn" label={`${risk.label} target`} />}
        </div>
        <p className="text-[13px] text-muted-foreground">{capitalize(plan.join(", "))}</p>
        {!enabled && warmup?.auto_paused_reason && (
          <p className="text-[13px] text-danger">{warmup.auto_paused_reason}</p>
        )}
        {bounceRate > 0 && (
          <p
            className={cn(
              "text-[13px]",
              isOverBounceLimit ? "text-danger" : "text-muted-foreground",
            )}
          >
            {bounceRate.toFixed(1)}% of {bounceSample} bounced in{" "}
            {warmup?.bounce_window_hours ?? 24} hours
            {bounceLimit != null && `, limit ${bounceLimit}%`}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 lg:order-last">
        <Switch
          checked={enabled}
          onCheckedChange={onToggle}
          aria-label={`Warm-up for ${sender.email_address}`}
          className="relative after:absolute after:-inset-2.5 after:content-['']"
        />
        <RowMenu label={`Warm-up options for ${sender.email_address}`}>
          <DropdownMenuItem onSelect={onOpenSettings}>Settings</DropdownMenuItem>
          <DropdownMenuItem onSelect={onReset} disabled={!warmup?.started_at}>
            Start over from day 1
          </DropdownMenuItem>
        </RowMenu>
      </div>

      <div className="col-span-2 grid grid-cols-2 gap-4 lg:gap-8">
        <DailyProgress
          label="Warm-up today"
          value={stats?.warmupSentToday ?? 0}
          max={progress && enabled ? progress.todayVolume : 0}
        />
        <DailyProgress label="All emails today" value={stats?.sentToday ?? 0} max={totalLimit} />
      </div>
    </div>
  );
}

function DailyProgress({ label, value, max }: { label: string; value: number; max: number }) {
  const width = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="space-y-2">
      <p className="text-[13px] text-muted-foreground">
        {label}
        <span className="block text-sm font-medium text-foreground">
          {max > 0 ? `${value} of ${max}` : value}
        </span>
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-chart" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
