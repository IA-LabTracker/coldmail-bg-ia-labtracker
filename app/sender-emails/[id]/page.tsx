import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/sender-email-detail/page";
import Phone from "@/components/phone/screens/sender-email-detail";

export default function SenderEmailDetailPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
