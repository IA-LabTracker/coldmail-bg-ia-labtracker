import {
  CalendarClock,
  FileText,
  Inbox,
  LayoutDashboard,
  Linkedin,
  LucideIcon,
  Mail,
  Megaphone,
  Search,
  Settings,
  Upload,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** One line on what the tab is for. Shown in the guest tour and the guest bar. */
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Outreach results at a glance, plus the full list of leads.",
  },
  {
    href: "/inbox",
    label: "Inbox",
    icon: Inbox,
    description: "Replies from leads, sorted by intent: interested, objection, out of office.",
  },
  {
    href: "/campaigns",
    label: "Campaigns",
    icon: Megaphone,
    description: "Results per campaign, and warm-up to raise each mailbox's volume gradually.",
  },
  {
    href: "/search",
    label: "Search & Trigger",
    icon: Search,
    description: "Describe a target market to start an automated lead search.",
  },
  {
    href: "/linkedin-table",
    label: "LinkedIn",
    icon: Linkedin,
    description: "LinkedIn messages sent to prospects, with status and replies.",
  },
  {
    href: "/schedules",
    label: "Schedules",
    icon: CalendarClock,
    description: "Campaigns set to send once or on a recurring schedule.",
  },
  {
    href: "/sender-emails",
    label: "Sender Emails",
    icon: Mail,
    description: "The mailboxes that send campaigns, with their daily limits and results.",
  },
  {
    href: "/templates",
    label: "Templates",
    icon: FileText,
    description: "Reusable email and LinkedIn messages, organized by platform.",
  },
  {
    href: "/import",
    label: "Import Leads",
    icon: Upload,
    description: "Upload a CSV or Excel file, review the rows, and save them as leads.",
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    description: "Webhook addresses and the connected LinkedIn account.",
  },
];
