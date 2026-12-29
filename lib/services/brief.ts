import { desc, eq } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import {
  campaigns,
  planOptions,
  type Campaign,
  type CampaignStatus,
  type User,
} from "@/db/schema";
import type { Brief } from "@/lib/brief";
import { AppError } from "@/lib/errors";
import { recommendOptions } from "@/lib/recommendations";

export async function createCampaign(user: User, brief: Brief): Promise<Campaign> {
  return db.transaction(async (tx) => {
    const [campaign] = await tx
      .insert(campaigns)
      .values({ ...brief, createdBy: user.id })
      .returning();

    const options = recommendOptions(brief, new Date());
    await tx
      .insert(planOptions)
      .values(options.map((option) => ({ ...option, campaignId: campaign.id })));
    return campaign;
  });
}

export async function listCampaigns(): Promise<Campaign[]> {
  return db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
}

export async function getCampaign(campaignId: string): Promise<Campaign> {
  const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, campaignId));
  if (!campaign) throw new AppError(404, "Campaign not found.");
  return campaign;
}

// The row lock makes a second request wait, so two launches cannot both succeed.
export async function lockCampaign(
  tx: Transaction,
  campaignId: string,
  allowedStatus: CampaignStatus,
): Promise<Campaign> {
  const [campaign] = await tx
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .for("update");
  if (!campaign) throw new AppError(404, "Campaign not found.");
  requireStatus(campaign, allowedStatus);
  return campaign;
}

const STATUS_ERRORS: Record<CampaignStatus, string> = {
  planning: "Approve the plan first.",
  drafting: "The plan is already approved and locked.",
  launched: "This campaign has already been launched.",
};

export function requireStatus(campaign: Campaign, allowedStatus: CampaignStatus) {
  if (campaign.status !== allowedStatus) {
    throw new AppError(409, STATUS_ERRORS[campaign.status]);
  }
}
