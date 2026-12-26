import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/inbox/page";
import Phone from "@/components/phone/screens/inbox";

export default function InboxPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
