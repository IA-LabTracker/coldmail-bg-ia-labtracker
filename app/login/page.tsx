import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/login/page";
import Phone from "@/components/phone/screens/login";

export default function LoginPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
