import {
  CalendarClock,
  FileText,
  House,
  Inbox,
  Linkedin,
  LucideIcon,
  Mail,
  Megaphone,
  Search,
  Settings2,
  Upload,
  Users,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** One line on what the tab is for. Shown in the guest tour and the guest bar. */
  description: string;
}

/** The daily work: first in the sidebar, and the tab bar below `lg`. */
export const MAIN_NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Home",
    icon: House,
    description: "Who wants to hear more, and how your outreach is doing.",
  },
  {
    href: "/inbox",
    label: "Inbox",
    icon: Inbox,
    description: "Replies from leads, sorted by intent: interested, objection, out of office.",
  },
  {
    href: "/leads",
    label: "Leads",
    icon: Users,
    description: "Everyone you found or imported. Select some to send them an email.",
  },
  {
    href: "/campaigns",
    label: "Campaigns",
    icon: Megaphone,
    description: "Results per campaign, and warm-up to raise each mailbox's volume gradually.",
  },
];

/** Below `lg` these are in the More tab. */
export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Outreach",
    items: [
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
        href: "/templates",
        label: "Templates",
        icon: FileText,
        description: "Reusable email and LinkedIn messages, organized by platform.",
      },
      {
        href: "/search",
        label: "Find leads",
        icon: Search,
        description: "Describe a target market to start an automated lead search.",
      },
    ],
  },
  {
    title: "Setup",
    items: [
      {
        href: "/sender-emails",
        label: "Sender emails",
        icon: Mail,
        description: "The mailboxes that send campaigns, with their daily limits and results.",
      },
      {
        href: "/import",
        label: "Import leads",
        icon: Upload,
        description: "Upload a CSV or Excel file, review the rows, and save them as leads.",
      },
      {
        href: "/settings",
        label: "Settings",
        icon: Settings2,
        description: "Webhook addresses and the connected LinkedIn account.",
      },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = [...MAIN_NAV, ...NAV_GROUPS.flatMap((group) => group.items)];

/** Remembered so that opening "/" goes back to the last screen. */
export const LAST_PAGE_KEY = "coldmail:last-page";

/** "/campaigns/Some%20name" belongs to "/campaigns". */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
