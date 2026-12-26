import { ByDevice } from "@/components/ByDevice";
import { PhoneOnly } from "@/components/PhoneOnly";
import Phone from "@/components/phone/screens/leads";

export default function LeadsPage() {
  return <ByDevice desktop={<PhoneOnly />} phone={<Phone />} />;
}
