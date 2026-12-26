import { ByDeviceLoading } from "@/components/ByDeviceLoading";
import DesktopLoading from "@/components/desktop/dashboard/loading";
import { ScreenSkeleton } from "@/components/phone/shared/ScreenSkeleton";

export default function Loading() {
  return <ByDeviceLoading desktop={<DesktopLoading />} phone={<ScreenSkeleton />} />;
}
