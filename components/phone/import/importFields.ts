import type { ImportRow } from "@/types";

/** Text fields that can be corrected before saving. */
export type ImportField = Exclude<keyof ImportRow, "keywords" | "status">;

export const IMPORT_FIELDS: { key: ImportField; label: string }[] = [
  { key: "company", label: "Company" },
  { key: "email", label: "Email" },
  { key: "lead_name", label: "Name" },
  { key: "phone", label: "Phone" },
  { key: "campaign_name", label: "Campaign" },
  { key: "industry", label: "Industry" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "address", label: "Address" },
];
