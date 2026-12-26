import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/pricing/page";
import Phone from "@/components/phone/screens/pricing";

export default function PricingPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
