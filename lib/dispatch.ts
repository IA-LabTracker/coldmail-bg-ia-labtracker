import type { Email, SenderEmail } from "@/types";

export interface PlatformSenders {
  platform: string;
  senders: SenderEmail[];
}

export interface Dispatch {
  sender_email: Record<string, unknown>;
  platform: string;
  emails: Email[];
}

/** Active mailboxes by the platform that sends for them, the largest group first. */
export function groupSendersByPlatform(senderEmails: SenderEmail[]): PlatformSenders[] {
  const groups = new Map<string, SenderEmail[]>();
  for (const sender of senderEmails) {
    if (sender.status !== "active" || !sender.platform || sender.platform === "none") continue;
    const group = groups.get(sender.platform);
    if (group) group.push(sender);
    else groups.set(sender.platform, [sender]);
  }
  return Array.from(groups, ([platform, senders]) => ({ platform, senders })).sort(
    (a, b) => b.senders.length - a.senders.length,
  );
}

/** The same address can be in several campaigns, but should get one email. */
export function uniqueByAddress(leads: Email[]): Email[] {
  const seen = new Set<string>();
  return leads.filter((lead) => {
    const address = lead.email.toLowerCase();
    if (seen.has(address)) return false;
    seen.add(address);
    return true;
  });
}

/**
 * The platform of each lead: the chosen one if it has a mailbox in use, otherwise taking
 * turns between those that do.
 */
export function assignPlatforms(
  leads: Email[],
  platforms: string[],
  choices: Record<string, string>,
): Map<string, string> {
  const assigned = new Map<string, string>();
  if (platforms.length === 0) return assigned;
  leads.forEach((lead, index) => {
    const choice = choices[lead.id];
    assigned.set(
      lead.id,
      platforms.includes(choice) ? choice : platforms[index % platforms.length],
    );
  });
  return assigned;
}

/** One group per mailbox. Leads of the same platform take turns between its mailboxes. */
export function buildDispatches(
  leads: Email[],
  assigned: Map<string, string>,
  groups: PlatformSenders[],
): Dispatch[] {
  return groups.flatMap(({ platform, senders }) => {
    const platformLeads = leads.filter((lead) => assigned.get(lead.id) === platform);
    return senders
      .map((sender, index) => ({
        sender_email: {
          id: sender.id,
          email_address: sender.email_address,
          display_name: sender.display_name,
          domain: sender.domain,
          provider: sender.provider,
          provider_id: sender.provider_id,
          platform: sender.platform,
        },
        platform,
        emails: platformLeads.filter((_, i) => i % senders.length === index),
      }))
      .filter((dispatch) => dispatch.emails.length > 0);
  });
}
