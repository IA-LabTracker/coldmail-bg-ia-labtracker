import { ByDeviceLoading } from "@/components/ByDeviceLoading";
import DesktopLoading from "@/components/desktop/sender-email-detail/loading";
import { ScreenSkeleton } from "@/components/phone/shared/ScreenSkeleton";

export default function Loading() {
  return <ByDeviceLoading desktop={<DesktopLoading />} phone={<ScreenSkeleton />} />;
}
