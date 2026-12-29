import type { Email, EmailTemplate, SenderEmail, SenderWarmup } from "@/types";

let nextId = 1;

/** A lead with only the fields the test cares about. */
export function lead(fields: Partial<Email> = {}): Email {
  const id = fields.id ?? `lead-${nextId++}`;
  return {
    id,
    email: `${id}@example.com`,
    company: "Acme",
    campaign_name: "Roofers",
    status: "researched",
    lead_classification: "cold",
    created_at: "2026-03-10T12:00:00.000Z",
    ...fields,
  } as Email;
}

export function sender(fields: Partial<SenderEmail> = {}): SenderEmail {
  const id = fields.id ?? `sender-${nextId++}`;
  return {
    id,
    email_address: `${id}@example.com`,
    platform: "resend",
    status: "active",
    ...fields,
  } as SenderEmail;
}

export function template(fields: Partial<EmailTemplate>): EmailTemplate {
  return { id: `template-${nextId++}`, platform: "any", is_default: false, ...fields } as EmailTemplate;
}

export function warmup(fields: Partial<SenderWarmup> = {}): SenderWarmup {
  return {
    enabled: true,
    start_volume: 2,
    increment_per_day: 3,
    daily_limit: 15,
    business_days_only: true,
    started_at: "2026-03-09T09:00:00-03:00",
    ...fields,
  } as SenderWarmup;
}
