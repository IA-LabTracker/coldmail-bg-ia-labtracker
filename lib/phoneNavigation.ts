import { Users } from "lucide-react";
import { NAV_ITEMS, NavItem } from "@/lib/navigation";

function navItem(href: string): NavItem {
  return NAV_ITEMS.find((item) => item.href === href)!;
}

/** The daily work. `TabBar` shows these and More. */
export const PHONE_TABS: NavItem[] = [
  {
    ...navItem("/dashboard"),
    description: "Who wants to hear more, and how your outreach is doing.",
  },
  navItem("/inbox"),
  {
    // A tab inside the dashboard on bigger screens.
    href: "/leads",
    label: "Leads",
    icon: Users,
    description: "Everyone you found or imported. Select some to send them an email.",
  },
  navItem("/campaigns"),
];

/** Everything else, in the More tab. */
export const MORE_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Outreach",
    items: ["/search", "/linkedin-table", "/schedules", "/templates"].map(navItem),
  },
  {
    title: "Setup",
    items: ["/sender-emails", "/import", "/settings"].map(navItem),
  },
];

export const PHONE_SCREENS: NavItem[] = [
  ...PHONE_TABS,
  ...MORE_GROUPS.flatMap((group) => group.items),
];

/** "/campaigns/Some%20name" belongs to "/campaigns". */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
