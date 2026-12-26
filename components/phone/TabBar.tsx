"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { SIDEBAR_LAST_PAGE_KEY } from "@/components/Sidebar";
import { PHONE_TABS, isActivePath } from "@/lib/phoneNavigation";
import { writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

const TABS = [...PHONE_TABS, { href: "/more", label: "More", icon: Menu }];

/** The phone's navigation. Screens that aren't a tab of their own live under More. */
export function TabBar() {
  const pathname = usePathname();
  const activeHref = PHONE_TABS.find((item) => isActivePath(pathname, item.href))?.href ?? "/more";

  return (
    <nav
      aria-label="Main"
      data-tour="menu"
      className="grid shrink-0 select-none grid-cols-5 border-t border-border bg-card px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1"
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const isActive = href === activeHref;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            onClick={() => writeStorage(SIDEBAR_LAST_PAGE_KEY, href)}
            className={cn(
              "flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-opacity active:opacity-60",
              isActive ? "text-link" : "text-muted-foreground",
            )}
          >
            <Icon className="h-6 w-6" strokeWidth={isActive ? 2.1 : 1.75} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
