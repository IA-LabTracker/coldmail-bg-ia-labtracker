import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/templates/page";
import Phone from "@/components/phone/screens/templates";

export default function TemplatesPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
