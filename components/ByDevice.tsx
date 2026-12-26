"use client";

import { ReactNode } from "react";
import { Logo } from "@/components/phone/Logo";
import { useIsPhone } from "@/hooks/useIsPhone";

interface ByDeviceProps {
  /** Tablets and computers: `components/desktop`. */
  desktop: ReactNode;
  /** Phones: `components/phone`. */
  phone: ReactNode;
}

/**
 * Shows a screen's phone version or its original version. Only one of them runs.
 *
 * The server can't tell which device is asking, so the page always starts as the original.
 * CSS hides that from phones until this component takes over.
 */
export function ByDevice({ desktop, phone }: ByDeviceProps) {
  const isPhone = useIsPhone();

  if (isPhone) return <>{phone}</>;

  return (
    <>
      <div className="contents phone:hidden">{desktop}</div>
      <div className="hidden min-h-dvh items-center justify-center bg-background phone:flex">
        <Logo />
      </div>
    </>
  );
}
