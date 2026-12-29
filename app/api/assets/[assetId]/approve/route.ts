import { plannerRoute } from "@/lib/api";
import { approveAsset } from "@/lib/services/assets";

export const POST = plannerRoute<{ assetId: string }>(async ({ user, params }) => {
  await approveAsset(user, params.assetId);
  return { ok: true };
});
