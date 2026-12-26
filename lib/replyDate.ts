import { format, isToday, isYesterday } from "date-fns";
import type { Email } from "@/types";

/** `time_we_got_reply` is free text written by N8N, so it may not be a date. */
export function repliedAt(email: Email): Date | null {
  for (const value of [email.time_we_got_reply, email.updated_at]) {
    const time = value ? Date.parse(value) : NaN;
    if (!Number.isNaN(time)) return new Date(time);
  }
  return null;
}

/** "Today", "Yesterday" or "Dec 24". */
export function formatReplyDay(email: Email): string {
  const date = repliedAt(email);
  if (!date) return email.time_we_got_reply ?? "";
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}
