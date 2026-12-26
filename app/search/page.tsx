import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/search/page";
import Phone from "@/components/phone/screens/search";

export default function SearchPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
