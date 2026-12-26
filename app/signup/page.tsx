import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/signup/page";
import Phone from "@/components/phone/screens/signup";

export default function SignupPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
