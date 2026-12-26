"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { SenderWarmup } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/phone/ui/dialog";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/phone/ui/switch";
import type { WarmupSettingsInput } from "@/hooks/useSenderWarmups";
import { WARMUP_LIMITS, classifyDailyLimit, daysToReach } from "@/lib/warmupRecommendations";

interface WarmupSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  senderLabel: string;
  warmup: SenderWarmup | null;
  onSave: (values: Required<WarmupSettingsInput>) => Promise<void>;
}

// Defaults tuned to industry rule-of-thumb: 5 → +1/day reaches 15 (optimal)
// around day 11, giving a gentle 14-day ramp for new mailboxes.
const DEFAULTS: Required<WarmupSettingsInput> = {
  start_volume: 5,
  increment_per_day: 1,
  daily_limit: WARMUP_LIMITS.OPTIMAL,
  business_days_only: true,
  bounce_threshold_pct: 5,
  bounce_window_hours: 24,
};

function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-[13px] text-muted-foreground">{description}</span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  ...inputProps
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        {...inputProps}
      />
    </div>
  );
}

export function WarmupSettingsDialog({
  open,
  onOpenChange,
  senderLabel,
  warmup,
  onSave,
}: WarmupSettingsDialogProps) {
  const [startVolume, setStartVolume] = useState(DEFAULTS.start_volume);
  const [increment, setIncrement] = useState(DEFAULTS.increment_per_day);
  const [dailyLimit, setDailyLimit] = useState(DEFAULTS.daily_limit);
  const [businessDaysOnly, setBusinessDaysOnly] = useState(DEFAULTS.business_days_only);
  const [bounceEnabled, setBounceEnabled] = useState(true);
  const [bounceThreshold, setBounceThreshold] = useState(DEFAULTS.bounce_threshold_pct as number);
  const [bounceWindow, setBounceWindow] = useState(DEFAULTS.bounce_window_hours);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStartVolume(warmup?.start_volume ?? DEFAULTS.start_volume);
    setIncrement(warmup?.increment_per_day ?? DEFAULTS.increment_per_day);
    setDailyLimit(warmup?.daily_limit ?? DEFAULTS.daily_limit);
    setBusinessDaysOnly(warmup?.business_days_only ?? DEFAULTS.business_days_only);
    setBounceEnabled(warmup?.bounce_threshold_pct != null);
    setBounceThreshold(warmup?.bounce_threshold_pct ?? (DEFAULTS.bounce_threshold_pct as number));
    setBounceWindow(warmup?.bounce_window_hours ?? DEFAULTS.bounce_window_hours);
  }, [open, warmup]);

  const error =
    startVolume < 1
      ? "Start with at least 1 email a day"
      : increment < 0
        ? "The daily increase can't be negative"
        : dailyLimit < startVolume
          ? "The target must be at least the starting volume"
          : bounceEnabled && (bounceThreshold <= 0 || bounceThreshold > 100)
            ? "The bounce limit must be between 0 and 100%"
            : bounceEnabled && bounceWindow < 1
              ? "The period must be at least 1 hour"
              : null;

  const risk = classifyDailyLimit(dailyLimit);
  const rampDays = daysToReach(startVolume, increment, dailyLimit);
  const rampTooFast =
    Number.isFinite(rampDays) && rampDays < WARMUP_LIMITS.MIN_WARMUP_DAYS && increment > 0;

  const warnings = [
    risk.level === "very_risky" &&
      `More than ${WARMUP_LIMITS.MAX} a day can burn your domain's reputation.`,
    risk.level === "risky" &&
      `${WARMUP_LIMITS.OPTIMAL + 1} to ${WARMUP_LIMITS.MAX} a day is the most a mailbox tolerates. ${WARMUP_LIMITS.OPTIMAL} is the sweet spot.`,
    rampTooFast &&
      `That is fast: a new mailbox needs at least ${WARMUP_LIMITS.MIN_WARMUP_DAYS} days of warm-up.`,
  ].filter(Boolean);

  const handleSave = async () => {
    if (error) return;
    setSaving(true);
    await onSave({
      start_volume: startVolume,
      increment_per_day: increment,
      daily_limit: dailyLimit,
      business_days_only: businessDaysOnly,
      bounce_threshold_pct: bounceEnabled ? bounceThreshold : null,
      bounce_window_hours: bounceWindow,
    });
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-6 sm:max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Warm-up settings</DialogTitle>
          <DialogDescription className="break-all">{senderLabel}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <NumberField
              id="start_volume"
              label="Start at"
              min={1}
              value={startVolume}
              onChange={setStartVolume}
            />
            <NumberField
              id="increment"
              label="Add a day"
              min={0}
              value={increment}
              onChange={setIncrement}
            />
            <NumberField
              id="daily_limit"
              label="Target"
              min={1}
              value={dailyLimit}
              onChange={setDailyLimit}
            />
          </div>
          <p className="text-[13px] text-muted-foreground">
            {increment > 0
              ? `Reaches ${dailyLimit} emails a day in ${rampDays} ${rampDays === 1 ? "day" : "days"}.`
              : `Stays at ${startVolume} emails a day.`}{" "}
            Up to {WARMUP_LIMITS.SAFE} is safe, {WARMUP_LIMITS.OPTIMAL} is ideal.
          </p>
          {warnings.length > 0 && (
            <div className="space-y-1 rounded-xl bg-warn/10 px-4 py-3 text-[13px]">
              {warnings.map((warning) => (
                <p key={String(warning)}>{warning}</p>
              ))}
            </div>
          )}
        </div>

        <ToggleRow
          id="business_days_only"
          label="Business days only"
          description="No sending or increase on Saturdays and Sundays"
          checked={businessDaysOnly}
          onCheckedChange={setBusinessDaysOnly}
        />

        <div className="space-y-4">
          <ToggleRow
            id="bounce_enabled"
            label="Pause when emails bounce"
            description="Protects your domain's reputation"
            checked={bounceEnabled}
            onCheckedChange={setBounceEnabled}
          />
          {bounceEnabled && (
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                id="bounce_pct"
                label="Above (%)"
                min={0.1}
                max={100}
                step={0.5}
                value={bounceThreshold}
                onChange={setBounceThreshold}
              />
              <NumberField
                id="bounce_hours"
                label="Within (hours)"
                min={1}
                value={bounceWindow}
                onChange={setBounceWindow}
              />
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!!error || saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
