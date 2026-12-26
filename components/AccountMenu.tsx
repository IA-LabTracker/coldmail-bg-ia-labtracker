"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ChevronsUpDown, CircleHelp, CreditCard, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { SignOutDialog } from "@/components/SignOutDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { setTourOpen } from "@/lib/guest/store";

const ICON_CLASS = "mr-2.5 h-4 w-4 text-muted-foreground";

/** Bottom of the sidebar. Below `lg`, the More tab has the same options. */
export function AccountMenu() {
  const { user, isGuest } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const isDark = resolvedTheme === "dark";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          data-tour="replay"
          className="flex h-9 min-w-0 items-center gap-2 rounded-lg px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="truncate">{isGuest ? "Guest" : user?.email}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" className="w-52">
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <UserRound className={ICON_CLASS} />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/pricing">
              <CreditCard className={ICON_CLASS} />
              Pricing
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setTheme(isDark ? "light" : "dark")}>
            {isDark ? <Sun className={ICON_CLASS} /> : <Moon className={ICON_CLASS} />}
            {isDark ? "Light theme" : "Dark theme"}
          </DropdownMenuItem>
          {isGuest ? (
            <DropdownMenuItem onSelect={() => setTourOpen(true)}>
              <CircleHelp className={ICON_CLASS} />
              Quick tour
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setSignOutOpen(true)}>
                <LogOut className={ICON_CLASS} />
                Sign out
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <SignOutDialog open={signOutOpen} onOpenChange={setSignOutOpen} />
    </>
  );
}
