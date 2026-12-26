import type { Email } from "@/types";

export interface LeadStats {
  total: number;
  /** Everything that left the mailbox, whatever happened to it afterwards. */
  sent: number;
  /** Includes replies: a lead who answered also opened the email. */
  opened: number;
  replied: number;
  bounced: number;
  hot: number;
}

const DISPATCHED = ["sent", "opened", "replied", "bounced"];

export function computeLeadStats(emails: Email[]): LeadStats {
  const stats: LeadStats = {
    total: emails.length,
    sent: 0,
    opened: 0,
    replied: 0,
    bounced: 0,
    hot: 0,
  };

  for (const { status, lead_classification } of emails) {
    if (DISPATCHED.includes(status)) stats.sent++;
    if (status === "opened" || status === "replied") stats.opened++;
    if (status === "replied") stats.replied++;
    if (status === "bounced") stats.bounced++;
    if (lead_classification === "hot") stats.hot++;
  }

  return stats;
}

/** Rounded percentage. Zero when there is nothing to divide by. */
export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export interface CampaignGroup extends LeadStats {
  name: string;
  replyRate: number;
  /** When its first lead was added. Zero if unknown. */
  createdAt: number;
}

/** Stands for the leads without a campaign. Schedules save it, so it can't change. */
export const NO_CAMPAIGN = "No Campaign";

interface CampaignQuery {
  eq(column: string, value: string): unknown;
  or(filters: string): unknown;
}

/** Narrows a query on `emails` to one campaign, or to the group of leads without one. */
export function inCampaign<Q>(query: Q, name: string): Q {
  // Checking `Q` against Supabase's builder types is too deep for TypeScript.
  const emails = query as unknown as CampaignQuery;
  const narrowed =
    name === NO_CAMPAIGN
      ? emails.or(`campaign_name.is.null,campaign_name.eq.,campaign_name.eq.${NO_CAMPAIGN}`)
      : emails.eq("campaign_name", name);
  return narrowed as Q;
}

export function groupByCampaign(emails: Email[]): CampaignGroup[] {
  const leadsByName = new Map<string, Email[]>();
  for (const email of emails) {
    const name = email.campaign_name || NO_CAMPAIGN;
    const leads = leadsByName.get(name);
    if (leads) leads.push(email);
    else leadsByName.set(name, [email]);
  }

  return Array.from(leadsByName, ([name, leads]) => {
    const stats = computeLeadStats(leads);
    let createdAt = 0;
    for (const { created_at } of leads) {
      const time = Date.parse(created_at);
      if (time && (!createdAt || time < createdAt)) createdAt = time;
    }
    return { ...stats, name, replyRate: percent(stats.replied, stats.sent), createdAt };
  });
}
