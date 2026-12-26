import { ByDeviceLoading } from "@/components/ByDeviceLoading";
import DesktopLoading from "@/components/desktop/root/loading";

export default function Loading() {
  return <ByDeviceLoading desktop={<DesktopLoading />} />;
}
