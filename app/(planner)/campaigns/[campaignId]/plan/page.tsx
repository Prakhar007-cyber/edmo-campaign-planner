import { CampaignHeading } from "@/components/campaign-heading";
import { PlanEditor } from "@/components/plan-editor";
import { loadCampaignPage } from "@/lib/campaign-page";
import { getPlanOptions } from "@/lib/services/plan";

export default async function PlanPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const campaign = await loadCampaignPage(params);
  const options = await getPlanOptions(campaign.id);

  return (
    <>
      <CampaignHeading campaign={campaign} step="Plan" />
      <PlanEditor campaign={campaign} initialOptions={options} />
    </>
  );
}
