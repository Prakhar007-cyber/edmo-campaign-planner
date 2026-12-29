import { parseBody, plannerRoute } from "@/lib/api";
import { assetContentSchema } from "@/lib/asset-content";
import { editAsset } from "@/lib/services/assets";

export const PUT = plannerRoute<{ assetId: string }>(async ({ user, request, params }) => {
  const content = await parseBody(request, assetContentSchema);
  await editAsset(user, params.assetId, content);
  return { ok: true };
});
