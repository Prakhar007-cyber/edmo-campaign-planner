import { parseBody, plannerRoute } from "@/lib/api";
import { briefSchema } from "@/lib/brief";
import { createCampaign } from "@/lib/services/brief";

export const POST = plannerRoute(async ({ user, request }) => {
  const brief = await parseBody(request, briefSchema);
  const campaign = await createCampaign(user, brief);
  return { id: campaign.id };
});
