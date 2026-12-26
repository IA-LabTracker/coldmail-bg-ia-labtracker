import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/import/page";
import Phone from "@/components/phone/screens/import";

export default function ImportPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
