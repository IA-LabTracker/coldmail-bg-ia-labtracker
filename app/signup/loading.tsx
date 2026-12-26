import { ByDeviceLoading } from "@/components/ByDeviceLoading";
import DesktopLoading from "@/components/desktop/signup/loading";

export default function Loading() {
  return <ByDeviceLoading desktop={<DesktopLoading />} />;
}
