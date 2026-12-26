import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/schedules/page";
import Phone from "@/components/phone/screens/schedules";

export default function SchedulesPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
