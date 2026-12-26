"use client";

import { Toaster as PhoneToaster } from "@/components/phone/ui/sonner";
import { Toaster } from "@/components/ui/sonner";
import { useIsPhone } from "@/hooks/useIsPhone";

export function DeviceToaster() {
  return useIsPhone() ? <PhoneToaster /> : <Toaster />;
}
