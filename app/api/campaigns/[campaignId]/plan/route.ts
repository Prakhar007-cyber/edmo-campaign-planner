import { parseBody, plannerRoute } from "@/lib/api";
import { planSchema } from "@/lib/plan";
import { savePlan } from "@/lib/services/plan";

export const PUT = plannerRoute<{ campaignId: string }>(async ({ user, request, params }) => {
  const { options } = await parseBody(request, planSchema);
  await savePlan(user, params.campaignId, options);
  return { ok: true };
});
