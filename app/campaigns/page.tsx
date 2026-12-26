import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/campaigns/page";
import Phone from "@/components/phone/screens/campaigns";

export default function CampaignsPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
