import type { ReplyIntent } from "@/lib/replyClassifier";

/** Colour of a status dot. See `components/shared/StatusDot.tsx`. */
export type Tone = "good" | "warn" | "bad" | "info" | "idle";

export interface Status {
  label: string;
  tone: Tone;
}

const EMAIL_STATUS: Record<string, Status> = {
  researched: { label: "Not sent", tone: "idle" },
  scheduled: { label: "Scheduled", tone: "info" },
  sent: { label: "Sent", tone: "info" },
  opened: { label: "Opened", tone: "warn" },
  replied: { label: "Replied", tone: "good" },
  bounced: { label: "Bounced", tone: "bad" },
};

const LINKEDIN_STATUS: Record<string, Status> = {
  pending: { label: "Not sent", tone: "idle" },
  sent: { label: "Sent", tone: "info" },
  delivered: { label: "Delivered", tone: "info" },
  read: { label: "Read", tone: "warn" },
  replied: { label: "Replied", tone: "good" },
  failed: { label: "Failed", tone: "bad" },
};

const TEMPERATURE: Record<string, Status> = {
  hot: { label: "Hot", tone: "bad" },
  warm: { label: "Warm", tone: "warn" },
  cold: { label: "Cold", tone: "info" },
};

const DEAL_STATUS: Record<string, Status> = {
  open: { label: "Open deal", tone: "info" },
  won: { label: "Won", tone: "good" },
  lost: { label: "Lost", tone: "idle" },
};

const SENDER_STATUS: Record<string, Status> = {
  active: { label: "Active", tone: "good" },
  pending: { label: "Pending", tone: "warn" },
  error: { label: "Error", tone: "bad" },
  suspended: { label: "Suspended", tone: "idle" },
};

const SCHEDULE_STATUS: Record<string, Status> = {
  active: { label: "Active", tone: "good" },
  paused: { label: "Paused", tone: "warn" },
  completed: { label: "Completed", tone: "idle" },
  draft: { label: "Draft", tone: "idle" },
};

export const INTENT_TONE: Record<ReplyIntent, Tone> = {
  positive: "good",
  objection: "warn",
  negative: "bad",
  ooo: "idle",
  unsubscribe: "idle",
  other: "info",
};

/** "follow_1" -> "Follow 1" */
export function humanize(value: string): string {
  const words = value.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function lookup(map: Record<string, Status>, value: string | null | undefined): Status {
  if (!value) return { label: "None", tone: "idle" };
  return map[value] ?? { label: humanize(value), tone: "idle" };
}

export const emailStatus = (value: string | null | undefined) => lookup(EMAIL_STATUS, value);
export const linkedInStatus = (value: string | null | undefined) => lookup(LINKEDIN_STATUS, value);
export const temperature = (value: string | null | undefined) => lookup(TEMPERATURE, value);
export const dealStatus = (value: string | null | undefined) => lookup(DEAL_STATUS, value);
export const senderStatus = (value: string | null | undefined) => lookup(SENDER_STATUS, value);
export const scheduleStatus = (value: string | null | undefined) => lookup(SCHEDULE_STATUS, value);
