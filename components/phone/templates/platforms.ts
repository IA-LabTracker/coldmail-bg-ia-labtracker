import { EmailTemplatePlatform } from "@/types";

/** Where a template can be used. The order is the one of the filter and of the form. */
export const TEMPLATE_PLATFORMS: { value: EmailTemplatePlatform; label: string; hint: string }[] = [
  { value: "any", label: "Any platform", hint: "Offered for every email you send." },
  { value: "google", label: "Gmail", hint: "Offered when you send through Gmail." },
  { value: "outlook", label: "Outlook", hint: "Offered when you send through Outlook." },
  { value: "smartlead", label: "SmartLead", hint: "Offered when you send through SmartLead." },
  { value: "resend", label: "Resend", hint: "Offered when you send through Resend." },
  { value: "zapmail", label: "Zapmail", hint: "Offered when you send through Zapmail." },
  { value: "linkedin", label: "LinkedIn", hint: "For LinkedIn messages." },
];

export function platformLabel(platform: EmailTemplatePlatform): string {
  return TEMPLATE_PLATFORMS.find((option) => option.value === platform)?.label ?? platform;
}
