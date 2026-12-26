import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/profile/page";
import Phone from "@/components/phone/screens/profile";

export default function ProfilePage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
