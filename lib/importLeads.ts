import { DEFAULT_REGION } from "@/lib/importParser";
import { supabase } from "@/lib/supabase";
import type { Email, EmailStatus, ImportRow } from "@/types";

const BATCH_SIZE = 100;

/** How far a lead has come. Importing it again can move it forward, never back. */
const STATUS_ORDER: EmailStatus[] = [
  "researched",
  "scheduled",
  "sent",
  "opened",
  "replied",
  "bounced",
];

const SAVED_COLUMNS =
  "email, company, region, industry, keywords, status, lead_name, phone, city, state, address, google_maps_url, lead_category";

export type SavedLead = Pick<
  Email,
  | "email"
  | "company"
  | "region"
  | "industry"
  | "keywords"
  | "status"
  | "lead_name"
  | "phone"
  | "city"
  | "state"
  | "address"
  | "google_maps_url"
  | "lead_category"
>;

function newLead(row: ImportRow) {
  return {
    company: row.company,
    email: row.email,
    region: row.region,
    industry: row.industry,
    keywords: row.keywords,
    status: row.status,
    response_content: "",
    lead_classification: "cold" as const,
    notes: "",
    lead_name: row.lead_name || null,
    phone: row.phone || null,
    city: row.city || null,
    state: row.state || null,
    address: row.address || null,
    google_maps_url: row.google_maps_url || null,
    lead_category: row.lead_category || null,
  };
}

/**
 * What the spreadsheet changes in a lead that is already saved. An empty cell changes nothing.
 * Notes, classification and replies aren't here, so the database keeps them.
 */
export function updatedLead(row: ImportRow, saved: SavedLead) {
  const isFurther = STATUS_ORDER.indexOf(row.status) > STATUS_ORDER.indexOf(saved.status);
  // The parser fills in this region when the spreadsheet has none.
  const region = row.region === DEFAULT_REGION ? "" : row.region;
  return {
    company: row.company || saved.company,
    email: saved.email,
    region: region || saved.region || row.region,
    industry: row.industry || saved.industry,
    keywords: row.keywords.length > 0 ? row.keywords : saved.keywords,
    status: isFurther ? row.status : saved.status,
    lead_name: row.lead_name || saved.lead_name,
    phone: row.phone || saved.phone,
    city: row.city || saved.city,
    state: row.state || saved.state,
    address: row.address || saved.address,
    google_maps_url: row.google_maps_url || saved.google_maps_url,
    lead_category: row.lead_category || saved.lead_category,
  };
}

async function findSaved(userId: string, rows: ImportRow[]): Promise<Map<string, SavedLead>> {
  // Leads without an address have nothing in common, so none of them is "the same lead".
  const addresses = rows.map((row) => row.email).filter(Boolean);
  if (addresses.length === 0) return new Map();
  const { data, error } = await supabase
    .from("emails")
    .select(SAVED_COLUMNS)
    .eq("user_id", userId)
    .in("email", addresses);
  if (error) throw error;
  return new Map((data as SavedLead[]).map((lead) => [lead.email, lead]));
}

async function save(leads: object[]) {
  if (leads.length === 0) return;
  const { error } = await supabase
    .from("emails")
    .upsert(leads, { onConflict: "user_id,email", ignoreDuplicates: false });
  if (error) throw error;
}

interface SaveImportedLeadsParams {
  userId: string;
  rows: ImportRow[];
  /** For the rows that don't name one. */
  defaultCampaign: string;
  onProgress: (savedCount: number) => void;
}

/** Adds the new leads and updates the ones already saved. Callers must `requireAccount()` first. */
export async function saveImportedLeads(params: SaveImportedLeadsParams): Promise<number> {
  const { userId, rows, defaultCampaign, onProgress } = params;
  let savedCount = 0;

  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    const batch = rows.slice(start, start + BATCH_SIZE);
    const savedLeads = await findSaved(userId, batch);
    const added: object[] = [];
    const updated: object[] = [];

    for (const row of batch) {
      const saved = savedLeads.get(row.email);
      const owner = {
        user_id: userId,
        campaign_name: row.campaign_name?.trim() || defaultCampaign.trim(),
      };
      if (saved) updated.push({ ...owner, ...updatedLead(row, saved) });
      else added.push({ ...owner, ...newLead(row) });
    }

    // Apart, because every row of a request changes the same columns.
    await save(added);
    await save(updated);
    savedCount += batch.length;
    onProgress(savedCount);
  }

  return savedCount;
}
