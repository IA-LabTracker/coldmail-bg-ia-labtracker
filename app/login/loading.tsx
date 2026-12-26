import { ByDeviceLoading } from "@/components/ByDeviceLoading";
import DesktopLoading from "@/components/desktop/login/loading";

export default function Loading() {
  return <ByDeviceLoading desktop={<DesktopLoading />} />;
}
