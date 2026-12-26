import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/terms/page";
import Phone from "@/components/phone/screens/terms";

export default function TermsPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
