import type { DateRange } from "react-day-picker";
import type { LinkedInMessage } from "@/types";

export interface LinkedInFilters {
  search: string;
  /** Empty means any, as in `classification`. */
  status: string;
  classification: string;
  dateRange: DateRange | undefined;
}

export const NO_LINKEDIN_FILTERS: LinkedInFilters = {
  search: "",
  status: "",
  classification: "",
  dateRange: undefined,
};

/** Every filter but the status, so the status chips can count what each of them would show. */
function matches(message: LinkedInMessage, filters: LinkedInFilters, search: string): boolean {
  if (filters.classification && message.lead_classification !== filters.classification) {
    return false;
  }

  const { from, to } = filters.dateRange ?? {};
  if (from || to) {
    const createdAt = Date.parse(message.created_at);
    if (Number.isNaN(createdAt)) return false;
    if (from && createdAt < from.getTime()) return false;
    if (to && createdAt > to.getTime()) return false;
  }

  if (!search) return true;
  return [
    `${message.first_name} ${message.last_name}`,
    message.current_company,
    message.current_position,
    message.headline,
    message.location,
  ].some((field) => field?.toLowerCase().includes(search));
}

export function filterLinkedInMessages(messages: LinkedInMessage[], filters: LinkedInFilters) {
  const search = filters.search.trim().toLowerCase();
  const statusCounts: Record<string, number> = {};
  const people: LinkedInMessage[] = [];
  let total = 0;

  for (const message of messages) {
    if (!matches(message, filters, search)) continue;
    total++;
    statusCounts[message.status] = (statusCounts[message.status] ?? 0) + 1;
    if (!filters.status || message.status === filters.status) people.push(message);
  }

  return { people, total, statusCounts };
}
