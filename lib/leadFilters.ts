import type { DateRange } from "react-day-picker";
import type { Email } from "@/types";

export interface LeadFilters {
  search: string;
  /** Empty means any, as in the other text filters. */
  status: string;
  classification: string;
  clientStep: string;
  campaign: string;
  dateRange: DateRange | undefined;
}

export const NO_LEAD_FILTERS: LeadFilters = {
  search: "",
  status: "",
  classification: "",
  clientStep: "",
  campaign: "",
  dateRange: undefined,
};

/** Every filter but the status, so the status chips can count what each of them would show. */
function matches(email: Email, filters: LeadFilters, search: string): boolean {
  if (filters.classification && email.lead_classification !== filters.classification) return false;
  if (filters.clientStep && email.client_step !== filters.clientStep) return false;
  if (filters.campaign && email.campaign_name !== filters.campaign) return false;

  const { from, to } = filters.dateRange ?? {};
  if (from || to) {
    const createdAt = Date.parse(email.created_at);
    if (Number.isNaN(createdAt)) return false;
    if (from && createdAt < from.getTime()) return false;
    if (to && createdAt > to.getTime()) return false;
  }

  if (!search) return true;
  return [email.lead_name, email.company, email.email, email.lead_category, email.client_tag].some(
    (field) => field?.toLowerCase().includes(search),
  );
}

export function filterLeads(emails: Email[], filters: LeadFilters) {
  const search = filters.search.trim().toLowerCase();
  const statusCounts: Record<string, number> = {};
  const leads: Email[] = [];
  let total = 0;

  for (const email of emails) {
    if (!matches(email, filters, search)) continue;
    total++;
    statusCounts[email.status] = (statusCounts[email.status] ?? 0) + 1;
    if (!filters.status || email.status === filters.status) leads.push(email);
  }

  return { leads, total, statusCounts };
}
