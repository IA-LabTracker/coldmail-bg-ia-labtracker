"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/components/AccountMenu";
import { Logo } from "@/components/Logo";
import { DemoToggle } from "@/components/guest/DemoToggle";
import { useAuth } from "@/contexts/AuthContext";
import { signInHref } from "@/lib/guest/store";
import { LAST_PAGE_KEY, MAIN_NAV, NAV_GROUPS, NavItem, isActivePath } from "@/lib/navigation";
import { writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

/** On screen from `lg` up. Below that, `TabBar` and the More tab replace it. */
export function Sidebar() {
  const { user, isGuest } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-6 overflow-y-auto px-3 py-5 lg:flex [@media(max-height:720px)]:gap-3">
      <Logo className="px-3" />

      <NavSection label="Main" items={MAIN_NAV} pathname={pathname} />
      {NAV_GROUPS.map((group) => (
        <NavSection
          key={group.title}
          label={group.title}
          title={group.title}
          items={group.items}
          pathname={pathname}
        />
      ))}

      <div className="mt-auto space-y-1">
        <DemoToggle className="w-full justify-start px-3" />
        <div className="flex items-center justify-between gap-2">
          <AccountMenu />
          {isGuest && (
            <Link
              href={signInHref(pathname)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-link hover:bg-muted"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}

interface NavSectionProps {
  label: string;
  title?: string;
  items: NavItem[];
  pathname: string;
}

function NavSection({ label, title, items, pathname }: NavSectionProps) {
  return (
    <nav aria-label={label} className="space-y-0.5">
      {title && <p className="px-3 pb-1.5 text-[13px] text-muted-foreground">{title}</p>}
      {items.map(({ href, label: name, icon: Icon }) => {
        const isActive = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            data-tour={href}
            aria-current={isActive ? "page" : undefined}
            onClick={() => writeStorage(LAST_PAGE_KEY, href)}
            className={cn(
              "flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
