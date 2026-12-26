"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { DemoToggle } from "@/components/guest/DemoToggle";
import { useAuth } from "@/contexts/AuthContext";
import { signInHref } from "@/lib/guest/store";

/** Top of every screen below `lg`. Navigation is in `TabBar`. */
export function MobileHeader() {
  const pathname = usePathname();
  const { isGuest } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex shrink-0 select-none items-center gap-1 bg-background/95 pl-5 pr-3 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
      <div className="flex h-14 flex-1 items-center">
        <Logo />
      </div>
      <DemoToggle />
      {isGuest && (
        <Link
          href={signInHref(pathname)}
          className="flex h-11 items-center rounded-lg px-2 text-[15px] font-semibold text-link active:opacity-60"
        >
          Sign in
        </Link>
      )}
    </header>
  );
}
