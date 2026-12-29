import { plannerRoute } from "@/lib/api";
import { regenerateAsset } from "@/lib/services/assets";

export const POST = plannerRoute<{ assetId: string }>(async ({ user, params }) => {
  await regenerateAsset(user, params.assetId);
  return { ok: true };
});
