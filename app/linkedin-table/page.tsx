import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/linkedin-table/page";
import Phone from "@/components/phone/screens/linkedin-table";

export default function LinkedInPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
