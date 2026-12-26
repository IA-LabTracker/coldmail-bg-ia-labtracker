"use client";

import { MobileHeader } from "@/components/MobileHeader";
import { Sidebar } from "@/components/Sidebar";
import { TabBar } from "@/components/TabBar";
import { GuestBar } from "@/components/guest/GuestBar";
import { useAuth } from "@/contexts/AuthContext";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, isGuest } = useAuth();

  if (!user) return <>{children}</>;

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* The only thing that scrolls. From `lg` up it is a panel beside the sidebar. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain lg:my-2 lg:mr-2 lg:rounded-2xl lg:bg-card">
          <MobileHeader />
          {isGuest && <GuestBar />}
          <main className="flex-1 lg:min-h-0">{children}</main>
        </div>
        <TabBar />
      </div>
    </div>
  );
}
