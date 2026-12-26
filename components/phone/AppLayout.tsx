"use client";

import { MobileHeader } from "@/components/phone/MobileHeader";
import { TabBar } from "@/components/phone/TabBar";
import { GuestBar } from "@/components/phone/guest/GuestBar";
import { useAuth } from "@/contexts/AuthContext";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, isGuest } = useAuth();

  if (!user) return <>{children}</>;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      {/* The only thing that scrolls. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain">
        <MobileHeader />
        {isGuest && <GuestBar />}
        <main className="flex-1">{children}</main>
      </div>
      <TabBar />
    </div>
  );
}
