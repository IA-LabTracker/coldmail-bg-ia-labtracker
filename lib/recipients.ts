import { classifyReply, type ReplyIntent } from "@/lib/replyClassifier";
import { supabase } from "@/lib/supabase";
import type { Email } from "@/types";

/** Why someone can't get another email, the strongest reason first. */
const REASONS = ["optedOut", "bounced", "replied"] as const;
export type LeftOutReason = (typeof REASONS)[number];

/** Reason by address, in lower case. */
export type LeftOut = Map<string, LeftOutReason>;

const LABELS: Record<"en" | "pt", { leftOut: string; reasons: Record<LeftOutReason, string> }> = {
  en: {
    leftOut: "left out",
    reasons: {
      optedOut: "said no or opted out",
      bounced: "bounced",
      replied: "already replied",
    },
  },
  pt: {
    leftOut: "de fora",
    reasons: {
      optedOut: "sem interesse ou com pedido para sair",
      bounced: "com e-mail devolvido",
      replied: "já com resposta",
    },
  },
};

/** PostgREST returns at most this many rows per request. */
const PAGE_SIZE = 1000;

type RepliedLead = Pick<Email, "id" | "email" | "status" | "reply_we_got">;

/** `chosenIntent` is what the user picked in the Inbox, instead of what the text says. */
export function leftOutReason(
  lead: Pick<Email, "status" | "reply_we_got">,
  chosenIntent?: ReplyIntent | null,
): LeftOutReason | null {
  const intent = chosenIntent ?? classifyReply(lead.reply_we_got);
  // The reply counts even if the status was changed afterwards.
  if (intent === "unsubscribe" || intent === "negative") return "optedOut";
  if (lead.status === "bounced") return "bounced";
  // An automatic reply isn't an answer.
  if (lead.status === "replied" && intent !== "ooo") return "replied";
  return null;
}

async function fetchAll<Row>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = (data ?? []) as Row[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

/**
 * Everyone who can't get another email, as the database has it now: the lists on screen may
 * be older than the latest replies. Throws if it can't tell, and then nothing should be sent.
 */
export async function loadLeftOut(userId: string): Promise<LeftOut> {
  const leads = () =>
    supabase.from("emails").select("id, email, status, reply_we_got").eq("user_id", userId);

  const [byStatus, byReply, actions] = await Promise.all([
    fetchAll<RepliedLead>((from, to) =>
      leads().in("status", ["replied", "bounced"]).order("id").range(from, to),
    ),
    fetchAll<RepliedLead>((from, to) =>
      leads().not("reply_we_got", "eq", "").order("id").range(from, to),
    ),
    fetchAll<{ email_id: string; intent_override: ReplyIntent | null }>((from, to) =>
      supabase
        .from("reply_actions")
        .select("email_id, intent_override")
        .eq("user_id", userId)
        .not("intent_override", "is", null)
        .order("email_id")
        .range(from, to),
    ),
  ]);

  const chosenIntents = new Map(actions.map((action) => [action.email_id, action.intent_override]));
  const leftOut: LeftOut = new Map();
  for (const lead of [...byStatus, ...byReply]) {
    const reason = leftOutReason(lead, chosenIntents.get(lead.id));
    if (!reason) continue;
    const address = lead.email.toLowerCase();
    const current = leftOut.get(address);
    if (!current || REASONS.indexOf(reason) < REASONS.indexOf(current)) {
      leftOut.set(address, reason);
    }
  }
  return leftOut;
}

export interface Recipients {
  /** Who can get the email. */
  leads: Email[];
  /** Why the others can't. */
  reasons: LeftOutReason[];
}

export function splitRecipients(leads: Email[], leftOut: LeftOut): Recipients {
  const reasons: LeftOutReason[] = [];
  const recipients = leads.filter((lead) => {
    const reason = leftOut.get(lead.email.toLowerCase());
    if (reason) reasons.push(reason);
    return !reason;
  });
  return { leads: recipients, reasons };
}

/** "3 left out: 1 bounced, 2 already replied". Nothing if nobody was. */
export function describeLeftOut(
  reasons: LeftOutReason[],
  language: "en" | "pt" = "en",
): string | undefined {
  if (reasons.length === 0) return undefined;
  const labels = LABELS[language];
  const parts = REASONS.flatMap((reason) => {
    const count = reasons.filter((other) => other === reason).length;
    return count > 0 ? `${count} ${labels.reasons[reason]}` : [];
  });
  return `${reasons.length} ${labels.leftOut}: ${parts.join(", ")}`;
}
