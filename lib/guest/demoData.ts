import { computeNextRunAt, WEEKDAY_INDEX } from "@/lib/scheduleLogic";
import { formatDate } from "@/lib/formatDate";
import { GUEST_USER_ID } from "@/lib/guest/store";
import type { GuestRow, GuestTables } from "@/lib/guest/client";
import type {
  DealStatus,
  Email,
  EmailStatus,
  EmailTemplate,
  LeadClassification,
  LinkedInMessage,
  LinkedInMessageStatus,
  Profile,
  ReplyAction,
  Schedule,
  SenderEmail,
  SenderWarmup,
  Settings,
  Subscription,
} from "@/types";

/**
 * Fictional data for guest mode's "demo data" button.
 *
 * Built once per page load from a fixed seed, so every screen shows the same leads and the
 * totals match across them. Dates are relative to now, so the charts never look stale.
 * All domains end in `.example`, which is reserved and can't receive email.
 */

const DAY = 86_400_000;
const HOUR = 3_600_000;
const NOW = Date.now();
const START_OF_TODAY = new Date(NOW).setHours(0, 0, 0, 0);

const iso = (ms: number) => new Date(ms).toISOString();
const daysAgo = (days: number) => iso(NOW - days * DAY);

/** mulberry32: small seeded generator, so the dataset is the same on every load. */
function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const random = createRandom(20_260_501);
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 10_000) / 100;

function pickWeighted<T>(options: readonly (readonly [T, number])[]): T {
  let roll = random() * options.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [value, weight] of options) {
    roll -= weight;
    if (roll < 0) return value;
  }
  return options[0][0];
}

// ─── Senders ──────────────────────────────────────────────────────────────

function sender(
  id: string,
  local: string,
  displayName: string,
  platform: SenderEmail["platform"],
  provider: SenderEmail["provider"],
  dailyLimit: number,
  createdDaysAgo: number,
  isDefault = false,
): SenderEmail {
  const domain = platform === "google" ? "brightreach.example" : "trybrightreach.example";
  return {
    id,
    user_id: GUEST_USER_ID,
    email_address: `${local}@${domain}`,
    display_name: displayName,
    domain,
    is_default: isDefault,
    provider,
    provider_id: null,
    status: "active",
    platform,
    daily_limit: dailyLimit,
    provider_metadata: {},
    last_synced_at: daysAgo(0),
    created_at: daysAgo(createdDaysAgo),
    updated_at: daysAgo(1),
  };
}

const senderEmails: SenderEmail[] = [
  sender("demo-sender-1", "alex", "Alex Morgan", "google", "google", 50, 120, true),
  sender("demo-sender-2", "alex.morgan", "Alex Morgan", "outlook", "outlook", 40, 90),
  sender("demo-sender-3", "hello", "Bright Reach", "smartlead", "smtp", 80, 60),
  sender("demo-sender-4", "team", "Bright Reach Team", "zapmail", "zapmail", 30, 65),
];

// ─── Leads ────────────────────────────────────────────────────────────────

interface CampaignSeed {
  name: string;
  region: string;
  industry: string;
  state: string;
  cities: string[];
  keywords: string[];
  companies: string[];
}

const CAMPAIGNS: CampaignSeed[] = [
  {
    name: "SaaS Founders",
    region: "California",
    industry: "Technology",
    state: "CA",
    cities: ["San Francisco", "San Diego", "Oakland"],
    keywords: ["software solutions", "b2b saas"],
    companies: [
      "Lumenstack Labs",
      "Patchwork Cloud",
      "Northbeam Software",
      "Quillbase",
      "Tidepool Systems",
      "Fernway Apps",
      "Copperline Data",
      "Orbitdesk Tools",
    ],
  },
  {
    name: "Dental Clinics",
    region: "Texas",
    industry: "Healthcare",
    state: "TX",
    cities: ["Austin", "Dallas", "Houston"],
    keywords: ["dental care", "medical services"],
    companies: [
      "Cedar Ridge Dental",
      "Bluebonnet Smiles",
      "Hill Country Orthodontics",
      "Lakeline Family Dentistry",
      "Mesquite Dental Group",
      "Riverwalk Oral Care",
      "Lone Oak Dental Studio",
    ],
  },
  {
    name: "Logistics Leaders",
    region: "Illinois",
    industry: "Logistics",
    state: "IL",
    cities: ["Chicago", "Joliet", "Aurora"],
    keywords: ["freight", "supply chain"],
    companies: [
      "Prairie Freight Partners",
      "Ironhook Logistics",
      "Lakeshore Cargo",
      "Switchyard Transport",
      "Gridline Distribution",
      "Halfmile Couriers",
      "Stonebridge Haulage",
    ],
  },
  {
    name: "Boutique Hotels",
    region: "Florida",
    industry: "Hospitality",
    state: "FL",
    cities: ["Miami", "Tampa", "Orlando"],
    keywords: ["hotel management", "hospitality services"],
    companies: [
      "Hotel Marigold Bay",
      "The Palmetto House",
      "Saltwater Inn & Suites",
      "Casa Verano",
      "Gulfwind Resort",
      "The Heron Lodge",
    ],
  },
  {
    name: "Real Estate Brokers",
    region: "New York",
    industry: "Real Estate",
    state: "NY",
    cities: ["Brooklyn", "Buffalo", "Albany"],
    keywords: ["property management", "real estate investing"],
    companies: [
      "Brownstone & Vale",
      "Harborlight Realty",
      "Keystep Properties",
      "Elmcourt Brokerage",
      "Fifth Lantern Homes",
      "Overlook Realty Group",
    ],
  },
];

const FIRST_NAMES = [
  "Maya", "Daniel", "Priya", "Lucas", "Elena", "Marcus", "Sofia", "Owen", "Amara", "Theo",
  "Camila", "Jonah", "Leila", "Victor", "Nora", "Rafael", "Hannah", "Dev", "Clara", "Isaac",
];
const LAST_NAMES = [
  "Alvarez", "Bennett", "Chowdhury", "Dawson", "Eriksen", "Fontaine", "Grant", "Hayashi",
  "Ibrahim", "Jensen", "Keller", "Lindqvist", "Mbeki", "Novak", "Okafor", "Pereira", "Quinn",
];
const ROLES = ["Owner", "Founder", "Operations Manager", "Marketing Director", "Head of Sales"];

/** Wording matters: the Inbox derives the intent from it (see `lib/replyClassifier.ts`). */
const REPLIES: Record<"positive" | "objection" | "negative" | "ooo" | "unsubscribe", string[]> = {
  positive: [
    "Hi Alex, this sounds interesting. We've been doing all of our outreach by hand. Can you send me more details on pricing?",
    "Thanks for reaching out. I'd love to see how this works. Are you free on Thursday afternoon?",
    "Good timing, we were just talking about this. Let's schedule a call for next week.",
    "Tell me more. How long does it usually take to get the first campaign running?",
  ],
  objection: [
    "Looks useful, but we have no budget left for this quarter. Reach out in a couple of months.",
    "I'm the wrong person for this. Our operations lead handles vendors.",
    "It's not the right time for us, we're in the middle of a system migration.",
  ],
  negative: [
    "Thanks, but we're not interested at the moment.",
    "No thanks, we already work with an agency.",
  ],
  ooo: [
    "I'm out of the office until Monday with limited access to email. For anything urgent, please contact our front desk.",
  ],
  unsubscribe: ["Please remove me from this list."],
};

/** Replies take these in turn, so that every Inbox filter has something to show. */
const REPLY_INTENTS: (keyof typeof REPLIES)[] = [
  "positive", "objection", "positive", "negative", "positive", "ooo",
  "positive", "objection", "negative", "positive", "unsubscribe",
];
let replyCount = 0;

const FOLLOW_UP =
  "Thanks for getting back to me! I'm sending a short overview with two examples from your industry. Would a 20-minute call this week work?";

const CLASSIFICATION_BY_STATUS: Record<EmailStatus, [LeadClassification, number][]> = {
  researched: [["cold", 1]],
  scheduled: [["cold", 1]],
  sent: [["cold", 8], ["warm", 2]],
  opened: [["warm", 6], ["cold", 4]],
  bounced: [["cold", 1]],
  replied: [["warm", 1]], // Replaced by the reply's intent below.
};

function buildLead(id: number, campaign: CampaignSeed, company: string): Email {
  const firstName = pick(FIRST_NAMES);
  const lastName = pick(LAST_NAMES);
  const city = pick(campaign.cities);
  const status = pickWeighted<EmailStatus>([
    ["sent", 38],
    ["opened", 26],
    ["replied", 14],
    // The dashboard funnel starts at "researched", so it needs more leads than "sent".
    ["researched", 110],
    ["scheduled", 6],
    ["bounced", 5],
  ]);
  const wasSent = status !== "researched" && status !== "scheduled";

  // The exponent skews dates towards today, so volume grows over the two months.
  const sentAt = NOW - 2 * HOUR - random() ** 1.3 * 58 * DAY;
  const createdAt = wasSent ? sentAt - (1 + random() * 3) * DAY : sentAt;
  const from = pickWeighted([
    [senderEmails[0], 5],
    [senderEmails[1], 3],
    [senderEmails[2], 3],
    [senderEmails[3], 1],
  ]);

  const lead = {
    id: `demo-lead-${id}`,
    user_id: GUEST_USER_ID,
    company,
    email: `${slug(firstName)}.${slug(lastName)}@${slug(company)}.example`,
    region: campaign.region,
    industry: campaign.industry,
    keywords: campaign.keywords,
    status,
    response_content: "",
    lead_classification: pickWeighted(CLASSIFICATION_BY_STATUS[status]),
    campaign_name: campaign.name,
    notes: "",
    // The column is nullable, although the type says otherwise.
    date_sent: (wasSent ? iso(sentAt) : null) as string,
    created_at: iso(createdAt),
    updated_at: iso(wasSent ? sentAt : createdAt),
    lead_name: `${firstName} ${lastName}`,
    phone: `+1 555 01${String(id % 100).padStart(2, "0")}`,
    city,
    state: campaign.state,
    lead_category: pick(ROLES),
    client_step: wasSent ? pick(["first_send", "follow_1", "follow_2"]) : undefined,
    sender_email: wasSent ? from.email_address : undefined,
    sender_email_id: wasSent ? from.id : null,
    dispatch_platform: wasSent ? from.platform : null,
    deal_status: null,
    deal_value: null,
    deal_closed_at: null,
  } satisfies Email;

  return status === "replied" ? withReply(lead, sentAt) : lead;
}

function withReply(lead: Email, sentAt: number): Email {
  const intent = REPLY_INTENTS[replyCount++ % REPLY_INTENTS.length];
  const repliedAt = sentAt + random() * Math.min(40 * HOUR, NOW - sentAt);

  let dealStatus: DealStatus | null = null;
  if (intent === "positive") dealStatus = pickWeighted([["open", 5], ["won", 4], ["lost", 1]]);
  if (intent === "objection" && random() < 0.4) dealStatus = "lost";

  return {
    ...lead,
    reply_we_got: pick(REPLIES[intent]),
    time_we_got_reply: formatDate(iso(repliedAt)),
    our_last_reply: intent === "positive" ? FOLLOW_UP : undefined,
    lead_classification:
      intent === "positive" ? "hot" : intent === "objection" ? "warm" : "cold",
    updated_at: iso(repliedAt),
    client_step: dealStatus === "won" ? "finished" : lead.client_step,
    deal_status: dealStatus,
    deal_value: dealStatus ? 1_500 + Math.round(random() * 21) * 500 : null,
    deal_closed_at: dealStatus === "won" || dealStatus === "lost" ? iso(repliedAt) : null,
    deal_lost_reason: dealStatus === "lost" ? "No budget this quarter" : null,
  };
}

function buildLeads(): Email[] {
  const leads: Email[] = [];
  for (const campaign of CAMPAIGNS) {
    for (const company of campaign.companies) {
      const contacts = 8 + Math.floor(random() * 7);
      for (let i = 0; i < contacts; i++) {
        leads.push(buildLead(leads.length + 1, campaign, company));
      }
    }
  }
  return leads;
}

const emails = buildLeads();

/** A few handled replies, so the Inbox's "Archived" view has something to show. */
const replyActions: ReplyAction[] = emails
  .filter((e) => e.reply_we_got && REPLIES.negative.includes(e.reply_we_got))
  .slice(0, 2)
  .map((e) => ({
    email_id: e.id,
    user_id: GUEST_USER_ID,
    intent_override: null,
    is_archived: true,
    archived_at: e.updated_at,
    created_at: e.updated_at,
    updated_at: e.updated_at,
  }));

// ─── Warm-up ──────────────────────────────────────────────────────────────

function warmup(
  senderId: string,
  startedDaysAgo: number,
  overrides: Partial<SenderWarmup> = {},
): SenderWarmup {
  return {
    id: `${senderId}-warmup`,
    user_id: GUEST_USER_ID,
    sender_email_id: senderId,
    enabled: true,
    start_volume: 5,
    increment_per_day: 1,
    daily_limit: 15,
    business_days_only: false,
    bounce_threshold_pct: 5,
    bounce_window_hours: 24,
    started_at: daysAgo(startedDaysAgo),
    paused_at: null,
    auto_paused_at: null,
    auto_paused_reason: null,
    topped_out_at: null,
    created_at: daysAgo(startedDaysAgo),
    updated_at: daysAgo(1),
    ...overrides,
  };
}

function pauseReason(senderId: string): string {
  const sends = emails.filter((e) => e.sender_email_id === senderId);
  const bounced = sends.filter((e) => e.status === "bounced").length;
  return `Bounce ${percent(bounced, sends.length)}% > threshold 5% (${bounced} of ${sends.length} sends)`;
}

/** One healthy, one growing, one near the limits in `WARMUP_LIMITS`, and one over them. */
const senderWarmups: SenderWarmup[] = [
  warmup("demo-sender-1", 45, { topped_out_at: daysAgo(28) }),
  warmup("demo-sender-2", 6),
  warmup("demo-sender-3", 9, { increment_per_day: 2, daily_limit: 25 }),
  warmup("demo-sender-4", 12, {
    enabled: false,
    increment_per_day: 3,
    daily_limit: 30,
    paused_at: daysAgo(2),
    auto_paused_at: daysAgo(2),
    auto_paused_reason: pauseReason("demo-sender-4"),
  }),
];

const warmupInteractions: GuestRow[] = [12, 7, 16].flatMap((sentToday, senderIndex) =>
  Array.from({ length: sentToday }, (_, i) => ({
    id: `demo-warmup-${senderIndex}-${i}`,
    sender: senderEmails[senderIndex].email_address,
    interaction_type: "sent",
    created_at: iso(START_OF_TODAY + ((NOW - START_OF_TODAY) * i) / sentToday),
  })),
);

// ─── Schedules ────────────────────────────────────────────────────────────

/** The latest past date that fits the schedule: the counterpart of `computeNextRunAt`. */
function lastRunAt({ scheduled_date, scheduled_time, recurring_days }: Schedule): string | null {
  const weekdays = recurring_days.map((day) => WEEKDAY_INDEX[day]);
  for (let offset = 0; offset < 60; offset++) {
    const date = localDate(-offset);
    const run = new Date(`${date}T${scheduled_time}:00`);
    const fits = scheduled_date ? date === scheduled_date : weekdays.includes(run.getDay());
    if (fits && run.getTime() < NOW) return run.toISOString();
  }
  return null;
}

function schedule(
  id: number,
  name: string,
  campaignName: string,
  hasRun: boolean,
  fields: Pick<Schedule, "type" | "status" | "scheduled_time"> & Partial<Schedule>,
): Schedule {
  const leads = emails.filter((e) => e.campaign_name === campaignName);
  const sent = leads.filter((e) => e.date_sent);
  // A completed schedule has sent to everyone it selected.
  const isCompleted = fields.status === "completed";
  const base: Schedule = {
    id: `demo-schedule-${id}`,
    user_id: GUEST_USER_ID,
    name,
    scheduled_date: null,
    recurring_days: [],
    lead_selections: [
      { campaignName, leadIds: isCompleted ? sent.map((e) => e.id) : [], allLeads: !isCompleted },
    ],
    sender_email_id: senderEmails[id % 3].id,
    total_leads: isCompleted ? sent.length : leads.length,
    leads_sent: hasRun ? sent.length : 0,
    created_at: daysAgo(id * 4),
    updated_at: daysAgo(id),
    next_run_at: null,
    last_run_at: null,
    ...fields,
  };
  return {
    ...base,
    next_run_at: base.status === "active" ? computeNextRunAt(base) : null,
    last_run_at: hasRun ? lastRunAt(base) : null,
  };
}

/** "yyyy-MM-dd" in local time, the format the schedule form saves. */
function localDate(offsetDays: number): string {
  const date = new Date(NOW + offsetDays * DAY);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const schedules: Schedule[] = [
  schedule(1, "SaaS follow-up", "SaaS Founders", true, {
    type: "recurring",
    status: "active",
    scheduled_time: "09:30",
    recurring_days: ["mon", "tue", "wed", "thu", "fri"],
  }),
  schedule(2, "Hotels: spring offer", "Boutique Hotels", false, {
    type: "one_time",
    status: "active",
    scheduled_time: "14:00",
    scheduled_date: localDate(4),
  }),
  schedule(3, "Weekly logistics batch", "Logistics Leaders", true, {
    type: "recurring",
    status: "paused",
    scheduled_time: "11:00",
    recurring_days: ["tue", "thu"],
  }),
  schedule(4, "Dental clinics launch", "Dental Clinics", true, {
    type: "one_time",
    status: "completed",
    scheduled_time: "10:00",
    scheduled_date: localDate(-9),
  }),
  schedule(5, "Brokers second touch", "Real Estate Brokers", false, {
    type: "one_time",
    status: "draft",
    scheduled_time: "16:00",
    scheduled_date: localDate(10),
  }),
];

// ─── Templates ────────────────────────────────────────────────────────────

function template(
  id: number,
  platform: EmailTemplate["platform"],
  name: string,
  description: string,
  subject: string,
  paragraphs: string[],
  isDefault = false,
): EmailTemplate {
  return {
    id: `demo-template-${id}`,
    user_id: GUEST_USER_ID,
    name,
    description,
    subject,
    body_html: paragraphs.map((p) => `<p>${p}</p>`).join("\n"),
    platform,
    is_default: isDefault,
    created_at: daysAgo(id * 9),
    updated_at: daysAgo(id * 2),
  };
}

const emailTemplates: EmailTemplate[] = [
  template(
    1,
    "any",
    "First contact",
    "Short opener for a new campaign",
    "Quick question about {{company}}",
    [
      "Hi {{lead_name}},",
      "I noticed {{company}} is growing in {{city}}. Teams your size often lose hours each week to manual outreach.",
      "We help them book more meetings without adding headcount. Open to a 15-minute call?",
      "Best,<br/>Alex",
    ],
    true,
  ),
  template(
    2,
    "google",
    "Friendly follow-up",
    "Sent three days after the first email",
    "Re: Quick question about {{company}}",
    [
      "Hi {{lead_name}},",
      "Following up in case my last note got buried. Would it help if I sent a two-minute video instead?",
      "Alex",
    ],
    true,
  ),
  template(
    3,
    "outlook",
    "Case study",
    "Shares a result from the same industry",
    "How a {{industry}} team booked 30% more meetings",
    [
      "Hi {{lead_name}},",
      "A {{industry}} company similar to {{company}} booked <strong>30% more meetings</strong> in two months.",
      "Want me to send you the one-page summary?",
      "Alex",
    ],
  ),
  template(
    4,
    "smartlead",
    "Last note",
    "Closes the sequence politely",
    "Should I close your file?",
    [
      "Hi {{lead_name}},",
      "I haven't heard back, so I'll assume the timing isn't right. If that changes, just reply here.",
      "Alex",
    ],
  ),
  template(
    5,
    "linkedin",
    "Connection request",
    "Under 300 characters",
    "Connection request",
    [
      "Hi {{lead_name}}, I work with {{industry}} teams on outreach and enjoyed reading about {{company}}. I'd be glad to connect.",
    ],
    true,
  ),
];

// ─── LinkedIn ─────────────────────────────────────────────────────────────

const LINKEDIN_ACCOUNT_ID = "demo-linkedin-account";

function buildLinkedInMessages(): LinkedInMessage[] {
  const reached: LinkedInMessageStatus[] = ["sent", "delivered", "read", "replied"];

  return CAMPAIGNS.flatMap((campaign) =>
    campaign.companies
      .slice(0, 5)
      .flatMap((company) =>
        Array.from({ length: 1 + Math.floor(random() * 3) }, () => ({ campaign, company })),
      ),
  ).map(({ campaign, company }, index) => {
    const firstName = pick(FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const position = pick(ROLES);
    const status = pickWeighted<LinkedInMessageStatus>([
      ["sent", 5],
      ["delivered", 6],
      ["read", 7],
      ["replied", 6],
      ["pending", 2],
      ["failed", 1],
    ]);
    const step = reached.indexOf(status);
    const sentAt = NOW - (1 + random() * 34) * DAY;
    const at = (minStep: number, hoursLater: number) =>
      step >= minStep ? iso(Math.min(NOW, sentAt + hoursLater * HOUR)) : null;
    const isInterested = status === "replied" && random() < 0.6;
    const handle = `${slug(firstName)}-${slug(lastName)}-demo`;

    return {
      id: `demo-linkedin-${index + 1}`,
      user_id: GUEST_USER_ID,
      account_id: LINKEDIN_ACCOUNT_ID,
      campaign_name: campaign.name,
      chat_id: `demo-chat-${index + 1}`,
      message_id: `demo-message-${index + 1}`,
      provider_id: "",
      public_identifier: handle,
      member_urn: "",
      linkedin_url: "",
      first_name: firstName,
      last_name: lastName,
      headline: `${position} at ${company}`,
      location: `${pick(campaign.cities)}, ${campaign.state}`,
      current_company: company,
      current_position: position,
      top_skills: ["Leadership", "Business development", campaign.industry],
      follower_count: 300 + Math.floor(random() * 4_000),
      connections_count: 150 + Math.floor(random() * 350),
      is_premium: random() < 0.3,
      profile_summary: `${position} working in ${campaign.industry.toLowerCase()} in ${campaign.region}.`,
      lead_quality_score: 45 + Math.floor(random() * 50),
      profile_picture_url: "",
      message_sent: `Hi ${firstName}, I work with ${campaign.industry.toLowerCase()} teams on outreach and enjoyed reading about ${company}. I'd be glad to connect.`,
      status,
      response_content:
        status !== "replied"
          ? ""
          : isInterested
            ? "Thanks for connecting! Happy to chat, what does your calendar look like next week?"
            : "Thanks, but this isn't something we need right now.",
      response_message_id: "",
      lead_classification: isInterested ? "hot" : status === "read" ? "warm" : "cold",
      notes: "",
      sent_at: at(0, 0),
      delivered_at: at(1, 1),
      read_at: at(2, 9),
      replied_at: at(3, 20),
      created_at: iso(sentAt),
      updated_at: iso(sentAt),
    } satisfies LinkedInMessage;
  });
}

// ─── Account ──────────────────────────────────────────────────────────────

const profile: Profile = {
  id: GUEST_USER_ID,
  full_name: "Alex Morgan",
  avatar_url: null,
  phone: "+1 555 0100",
  company_name: "Bright Reach",
  created_at: daysAgo(120),
  updated_at: daysAgo(3),
};

const subscription: Subscription = {
  id: "demo-subscription",
  user_id: GUEST_USER_ID,
  plan: "professional",
  billing_cycle: "monthly",
  status: "active",
  current_period_start: daysAgo(11),
  current_period_end: daysAgo(-19),
  cancel_at_period_end: false,
  created_at: daysAgo(120),
  updated_at: daysAgo(11),
};

const settings: Settings = {
  id: "demo-settings",
  user_id: GUEST_USER_ID,
  webhook_url: "https://automation.brightreach.example/webhook/leads",
  email_template: "",
  linkedin_account_id: LINKEDIN_ACCOUNT_ID,
  linkedin_webhook_url: "https://automation.brightreach.example/webhook/linkedin",
  created_at: daysAgo(120),
  updated_at: daysAgo(30),
};

const linkedInAccount = {
  id: LINKEDIN_ACCOUNT_ID,
  user_id: GUEST_USER_ID,
  account_id: LINKEDIN_ACCOUNT_ID,
  display_name: "Alex Morgan",
  provider: "LINKEDIN",
  status: "OK",
  linkedin_username: "alex-morgan-demo",
  connected_at: daysAgo(80),
  is_active: true,
};

const tables = {
  emails,
  reply_actions: replyActions,
  sender_emails: senderEmails,
  sender_warmups: senderWarmups,
  email_warmup_interactions: warmupInteractions,
  email_templates: emailTemplates,
  schedules,
  linkedin_messages: buildLinkedInMessages(),
  linkedin_accounts: [linkedInAccount],
  profiles: [profile],
  subscriptions: [subscription],
  settings: [settings],
};

export function getDemoTables(): GuestTables {
  return tables as unknown as GuestTables;
}

// ─── Database functions ───────────────────────────────────────────────────

function groupLeadsBy(key: (lead: Email) => string | null | undefined): Map<string, Email[]> {
  const groups = new Map<string, Email[]>();
  for (const lead of emails) {
    const value = key(lead);
    if (!value) continue;
    const group = groups.get(value);
    if (group) group.push(lead);
    else groups.set(value, [lead]);
  }
  return groups;
}

/** Same results as the SQL functions in `supabase/migrations`, computed from the demo leads. */
export function runDemoRpc(name: string): GuestRow[] {
  switch (name) {
    case "user_campaign_names":
      return CAMPAIGNS.map((c) => ({ campaign_name: c.name })).sort((a, b) =>
        a.campaign_name.localeCompare(b.campaign_name),
      );

    case "sender_email_stats":
      return Array.from(groupLeadsBy((e) => e.sender_email_id)).map(([senderId, leads]) => {
        const count = (status: EmailStatus) => leads.filter((e) => e.status === status).length;
        return {
          sender_email_id: senderId,
          total: leads.length,
          sent: count("sent"),
          replied: count("replied"),
          bounced: count("bounced"),
          opened: count("opened"),
        };
      });

    case "pipeline_metrics":
      return Array.from(groupLeadsBy((e) => e.campaign_name))
        .map(([campaignName, leads]) => {
          const deals = (status: DealStatus) => leads.filter((e) => e.deal_status === status);
          const value = (list: Email[]) => list.reduce((sum, e) => sum + (e.deal_value ?? 0), 0);
          const replied = leads.filter((e) => e.status === "replied").length;
          const dispatched = leads.filter((e) => e.date_sent).length;
          const won = deals("won");
          const lost = deals("lost");
          return {
            campaign_name: campaignName,
            total_leads: leads.length,
            replied,
            open_deals: deals("open").length,
            won_deals: won.length,
            lost_deals: lost.length,
            pipeline_value: value(deals("open")),
            closed_won_value: value(won),
            reply_rate: percent(replied, dispatched),
            win_rate: percent(won.length, won.length + lost.length),
          };
        })
        .sort(
          (a, b) =>
            b.closed_won_value - a.closed_won_value || b.pipeline_value - a.pipeline_value,
        );

    default:
      return [];
  }
}

// ─── Forms ────────────────────────────────────────────────────────────────

export const DEMO_SEARCH = {
  region: "Austin, Texas",
  industry: "Healthcare",
  keywords: "dental clinic, orthodontist, family dentistry",
  campaignName: "Dental Clinics",
};

/** A spreadsheet for the import wizard. Some rows are incomplete, to show the warnings. */
export function buildDemoImportFile(): File {
  const header =
    "company,email,region,industry,keywords,status,campaign_name,lead_name,phone,city,state,lead_category";
  const rows = emails
    .filter((e) => e.status === "researched")
    .filter((_, i) => i % 9 === 0) // A few from each campaign.
    .map((e, i) => [
      e.company,
      i % 9 === 4 ? "" : e.email,
      e.region,
      e.industry,
      e.keywords.join("; "),
      e.status,
      i % 6 === 3 ? "" : e.campaign_name,
      i % 11 === 7 ? "" : e.lead_name,
      e.phone,
      e.city,
      e.state,
      e.lead_category,
    ]);
  const csv = [header, ...rows.map((r) => r.map((cell) => `"${cell ?? ""}"`).join(","))].join("\n");
  return new File([csv], "demo-leads.csv", { type: "text/csv" });
}
