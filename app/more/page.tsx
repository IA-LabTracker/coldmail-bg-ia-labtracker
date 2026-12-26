import { ByDevice } from "@/components/ByDevice";
import { PhoneOnly } from "@/components/PhoneOnly";
import Phone from "@/components/phone/screens/more";

export default function MorePage() {
  return <ByDevice desktop={<PhoneOnly />} phone={<Phone />} />;
}
