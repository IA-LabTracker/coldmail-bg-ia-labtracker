import { ByDevice } from "@/components/ByDevice";
import Desktop from "@/components/desktop/campaign-detail/page";
import Phone from "@/components/phone/screens/campaign-detail";

export default function CampaignDetailPage() {
  return <ByDevice desktop={<Desktop />} phone={<Phone />} />;
}
