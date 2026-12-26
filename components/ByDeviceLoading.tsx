import { ReactNode } from "react";
import { Logo } from "@/components/phone/Logo";

/** Like `ByDevice`, but for loading states: CSS picks one, so it also works before any script. */
export function ByDeviceLoading({ desktop, phone }: { desktop: ReactNode; phone?: ReactNode }) {
  return (
    <>
      <div className="contents phone:hidden">{desktop}</div>
      <div className="hidden phone:contents">
        {phone ?? (
          <div className="flex min-h-dvh items-center justify-center bg-background">
            <Logo className="animate-pulse" />
          </div>
        )}
      </div>
    </>
  );
}
