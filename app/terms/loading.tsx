import { ByDeviceLoading } from "@/components/ByDeviceLoading";
import DesktopLoading from "@/components/desktop/terms/loading";

export default function Loading() {
  return <ByDeviceLoading desktop={<DesktopLoading />} />;
}
