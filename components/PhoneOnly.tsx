"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isPhoneNow } from "@/hooks/useIsPhone";

/** Leads and More only exist on phones. Elsewhere their links open the dashboard. */
export function PhoneOnly() {
  const router = useRouter();

  useEffect(() => {
    // A phone also passes through here for a moment, before `ByDevice` knows it is one.
    if (!isPhoneNow()) router.replace("/dashboard");
  }, [router]);

  return null;
}
