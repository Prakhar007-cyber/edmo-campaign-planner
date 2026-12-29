import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, campaigns, planOptions, type Asset, type User } from "@/db/schema";
import { getAssetLabel } from "@/lib/asset-content";
import { checkContent } from "@/lib/checks";
import { AppError } from "@/lib/errors";
import { getPlanProblem, getPlanTotals } from "@/lib/plan";
import { writeAudit } from "@/lib/services/audit";
import { lockCampaign } from "@/lib/services/brief";

function requireAllApproved(campaignAssets: Asset[]) {
  const waiting = campaignAssets.filter(({ status }) => status !== "approved");
  if (waiting.length === 0) return;
  const labels = waiting.map(({ content }) => getAssetLabel(content)).join(", ");
  throw new AppError(422, `Approve these assets first: ${labels}.`);
}

function requireChecksPass(campaignAssets: Asset[]) {
  const issues = campaignAssets.flatMap(({ content }) =>
    checkContent(content).map(({ field, message }) => ({
      field,
      message: `${getAssetLabel(content)}: ${message}`,
    })),
  );
  if (issues.length > 0) throw new AppError(422, "Some assets no longer pass the checks.", issues);
}

export async function launchCampaign(user: User, campaignId: string) {
  await db.transaction(async (tx) => {
    const campaign = await lockCampaign(tx, campaignId, "drafting");
    const options = await tx
      .select()
      .from(planOptions)
      .where(eq(planOptions.campaignId, campaignId));
    const campaignAssets = await tx.select().from(assets).where(eq(assets.campaignId, campaignId));

    const problem = getPlanProblem(options, campaign.budget);
    if (problem) throw new AppError(422, problem);
    requireAllApproved(campaignAssets);
    requireChecksPass(campaignAssets);

    await tx
      .update(campaigns)
      .set({ status: "launched", launchedAt: new Date() })
      .where(eq(campaigns.id, campaignId));
    await writeAudit(tx, {
      userId: user.id,
      campaignId,
      action: "Campaign launched",
      details: `${getPlanTotals(options).count} channels, landing page and registration form`,
    });
  });
}
