import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/settings/page";
import Phone from "@/components/phone/screens/settings";

export default function SettingsPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
