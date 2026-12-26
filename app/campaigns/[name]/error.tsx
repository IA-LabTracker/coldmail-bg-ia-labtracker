"use client";

import { ByDevice } from "@/components/ByDevice";
import DesktopError from "@/components/desktop/campaign-detail/error";
import { ScreenError } from "@/components/phone/shared/ScreenError";

export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ByDevice desktop={<DesktopError {...props} />} phone={<ScreenError {...props} />} />;
}
