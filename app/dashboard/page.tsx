import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/dashboard/page";
import Phone from "@/components/phone/screens/dashboard";

export default function DashboardPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
