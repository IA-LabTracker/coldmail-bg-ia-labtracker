import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/sender-emails/page";
import Phone from "@/components/phone/screens/sender-emails";

export default function SenderEmailsPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
