import { plannerRoute } from "@/lib/api";
import { approvePlan } from "@/lib/services/plan";

export const POST = plannerRoute<{ campaignId: string }>(async ({ user, params }) => {
  await approvePlan(user, params.campaignId);
  return { ok: true };
});
