import { addDays, format, parseISO, startOfDay, subDays } from "date-fns";
import { NO_CAMPAIGN } from "@/lib/leadStats";
import { repliedAt } from "@/lib/replyDate";
import type { Email } from "@/types";

const WEEK_COUNT = 8;
const TOP_COMPANY_COUNT = 6;
const DAY_MS = 86_400_000;

export type OutreachMetric = "sent" | "opened" | "replied" | "bounced";

type Counts = Record<OutreachMetric, number>;

export interface WeekStats extends Counts {
  /** "Dec 20 to 26" */
  label: string;
  start: Date;
}

export interface CampaignStats extends Counts {
  name: string;
  total: number;
  hot: number;
}

export interface CompanyStats {
  name: string;
  total: number;
  replied: number;
  temperature: "hot" | "warm" | "cold";
}

export interface OutreachStats extends Counts {
  total: number;
  hot: number;
  warm: number;
  cold: number;
  weeks: WeekStats[];
  campaigns: CampaignStats[];
  companies: CompanyStats[];
}

const noCounts = (): Counts => ({ sent: 0, opened: 0, replied: 0, bounced: 0 });

/** A lead only has its latest status: one that replied was also sent and opened. */
function reached(status: string): OutreachMetric[] {
  switch (status) {
    case "sent":
      return ["sent"];
    case "opened":
      return ["sent", "opened"];
    case "replied":
      return ["sent", "opened", "replied"];
    case "bounced":
      return ["sent", "bounced"];
    default:
      return [];
  }
}

function sentAt(email: Email): Date {
  // `date_sent` is nullable in the database, although the type says otherwise.
  return parseISO(email.date_sent || email.created_at);
}

function buildWeeks(now: Date): WeekStats[] {
  const firstDay = startOfDay(subDays(now, WEEK_COUNT * 7 - 1));
  return Array.from({ length: WEEK_COUNT }, (_, i) => {
    const start = addDays(firstDay, i * 7);
    const end = addDays(start, 6);
    const isSameMonth = start.getMonth() === end.getMonth();
    return {
      ...noCounts(),
      start,
      label: `${format(start, "MMM d")} to ${format(end, isSameMonth ? "d" : "MMM d")}`,
    };
  });
}

function getOrAdd<T>(map: Map<string, T>, key: string, create: () => T): T {
  let value = map.get(key);
  if (!value) {
    value = create();
    map.set(key, value);
  }
  return value;
}

/** Everything the phone dashboard shows about the leads, in one pass over them. */
export function computeOutreachStats(emails: Email[], now: Date): OutreachStats {
  const totals = noCounts();
  const temperatures = { hot: 0, warm: 0, cold: 0 };
  const weeks = buildWeeks(now);
  const campaigns = new Map<string, CampaignStats>();
  const companies = new Map<string, CompanyStats>();

  const weekOf = (date: Date): WeekStats | undefined => {
    const days = Math.round((startOfDay(date).getTime() - weeks[0].start.getTime()) / DAY_MS);
    return weeks[Math.floor(days / 7)];
  };

  for (const email of emails) {
    const temperature = email.lead_classification;
    if (temperature) temperatures[temperature]++;

    const campaignName = email.campaign_name || NO_CAMPAIGN;
    const campaign = getOrAdd(campaigns, campaignName, () => ({
      ...noCounts(),
      name: campaignName,
      total: 0,
      hot: 0,
    }));
    campaign.total++;
    if (temperature === "hot") campaign.hot++;

    const companyName = email.company || "Unknown";
    const company = getOrAdd<CompanyStats>(companies, companyName, () => ({
      name: companyName,
      total: 0,
      replied: 0,
      temperature: "cold",
    }));
    company.total++;
    if (email.status === "replied") company.replied++;
    if (temperature === "hot") company.temperature = "hot";
    else if (company.replied > 0 && company.temperature === "cold") company.temperature = "warm";

    for (const metric of reached(email.status)) {
      totals[metric]++;
      campaign[metric]++;
      const date = metric === "replied" ? (repliedAt(email) ?? sentAt(email)) : sentAt(email);
      const week = weekOf(date);
      if (week) week[metric]++;
    }
  }

  return {
    ...totals,
    ...temperatures,
    total: emails.length,
    weeks,
    campaigns: Array.from(campaigns.values()).sort(
      (a, b) => b.replied - a.replied || b.sent - a.sent,
    ),
    companies: Array.from(companies.values())
      .sort((a, b) => b.replied - a.replied || b.total - a.total)
      .slice(0, TOP_COMPANY_COUNT),
  };
}

/** "20%". Of nothing, 0%. */
export function percent(part: number, whole: number): string {
  return `${whole > 0 ? Math.round((part / whole) * 100) : 0}%`;
}
