"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ChevronRight,
  CircleHelp,
  CreditCard,
  LogIn,
  LogOut,
  LucideIcon,
  Moon,
  UserRound,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { SignOutDialog } from "@/components/SignOutDialog";
import { Page, PageHeader, Panel } from "@/components/shared/Page";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { setTourOpen, signInHref } from "@/lib/guest/store";
import { NAV_GROUPS } from "@/lib/navigation";

const ROW_CLASS =
  "flex h-14 w-full items-center gap-3.5 text-left text-base transition-opacity active:opacity-60";

/** Below `lg`, everything that isn't in the tab bar. The sidebar has the same on a computer. */
export default function MorePage() {
  const pathname = usePathname();
  const { isGuest } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <AppLayout>
      <Page>
        <PageHeader title="More" />

        {NAV_GROUPS.map((group) => (
          <Group key={group.title} title={group.title}>
            {group.items.map((item) => (
              <LinkRow key={item.href} href={item.href} icon={item.icon} label={item.label} />
            ))}
          </Group>
        ))}

        <Group title="You">
          <LinkRow href="/profile" icon={UserRound} label="Profile" />
          <LinkRow href="/pricing" icon={CreditCard} label="Pricing" />
          <label className={ROW_CLASS}>
            <RowIcon icon={Moon} />
            <span className="flex-1">Dark theme</span>
            <Switch
              checked={resolvedTheme === "dark"}
              onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            />
          </label>
          {isGuest ? (
            <>
              <button
                type="button"
                data-tour="replay"
                className={ROW_CLASS}
                onClick={() => setTourOpen(true)}
              >
                <RowIcon icon={CircleHelp} />
                Quick tour
              </button>
              <LinkRow href={signInHref(pathname)} icon={LogIn} label="Sign in" />
            </>
          ) : (
            <button type="button" className={ROW_CLASS} onClick={() => setSignOutOpen(true)}>
              <RowIcon icon={LogOut} />
              Sign out
            </button>
          )}
        </Group>
      </Page>
      <SignOutDialog open={signOutOpen} onOpenChange={setSignOutOpen} />
    </AppLayout>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-[13px] text-muted-foreground">{title}</h2>
      <Panel>{children}</Panel>
    </section>
  );
}

function RowIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon className="h-[21px] w-[21px] shrink-0 text-muted-foreground" strokeWidth={1.75} />;
}

function LinkRow({ href, icon, label }: { href: string; icon: LucideIcon; label: string }) {
  return (
    <Link href={href} className={ROW_CLASS}>
      <RowIcon icon={icon} />
      <span className="flex-1">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}
