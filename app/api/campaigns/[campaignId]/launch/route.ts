import { plannerRoute } from "@/lib/api";
import { launchCampaign } from "@/lib/services/launch";

export const POST = plannerRoute<{ campaignId: string }>(async ({ user, params }) => {
  await launchCampaign(user, params.campaignId);
  return { ok: true };
});
