import { eq, sql } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import { assets, type Asset, type User } from "@/db/schema";
import { getAssetLabel, type AssetContent } from "@/lib/asset-content";
import { checkContent } from "@/lib/checks";
import { AppError } from "@/lib/errors";
import { generateContent } from "@/lib/generator";
import type { AssetRequest } from "@/lib/generator/types";
import { writeAudit } from "@/lib/services/audit";
import { getCampaign, lockCampaign, requireStatus } from "@/lib/services/brief";

export async function getAssets(campaignId: string): Promise<Asset[]> {
  return db
    .select()
    .from(assets)
    .where(eq(assets.campaignId, campaignId))
    .orderBy(sql`content->>'type'`, sql`content->>'channel'`);
}

async function getAsset(source: Transaction | typeof db, assetId: string): Promise<Asset> {
  const [asset] = await source.select().from(assets).where(eq(assets.id, assetId));
  if (!asset) throw new AppError(404, "Asset not found.");
  return asset;
}

// The asset is read again after the lock, because another request may have changed it.
async function lockAsset(tx: Transaction, assetId: string): Promise<Asset> {
  const { campaignId } = await getAsset(tx, assetId);
  await lockCampaign(tx, campaignId, "drafting");
  return getAsset(tx, assetId);
}

function toRequest(content: AssetContent): AssetRequest {
  if (content.type === "ad") return { type: "ad", channel: content.channel };
  return { type: content.type };
}

function isSameKind(a: AssetContent, b: AssetContent): boolean {
  if (a.type === "ad" && b.type === "ad") return a.channel === b.channel;
  return a.type === b.type;
}

function describe(asset: Asset): string {
  const label = getAssetLabel(asset.content);
  return asset.status === "approved" ? `${label}, sent back to draft` : label;
}

export async function editAsset(user: User, assetId: string, content: AssetContent) {
  await db.transaction(async (tx) => {
    const asset = await lockAsset(tx, assetId);
    if (!isSameKind(asset.content, content)) {
      throw new AppError(400, "The asset type and channel cannot be changed.");
    }
    await tx.update(assets).set({ content, status: "draft" }).where(eq(assets.id, assetId));
    await writeAudit(tx, {
      userId: user.id,
      campaignId: asset.campaignId,
      action: "Asset edited",
      details: describe(asset),
    });
  });
}

export async function regenerateAsset(user: User, assetId: string) {
  const { campaignId, content, variant } = await getAsset(db, assetId);
  const campaign = await getCampaign(campaignId);
  requireStatus(campaign, "drafting");

  const nextVariant = variant + 1;
  const newContent = await generateContent(campaign, toRequest(content), nextVariant, content);

  await db.transaction(async (tx) => {
    const asset = await lockAsset(tx, assetId);
    await tx
      .update(assets)
      .set({ content: newContent, variant: nextVariant, status: "draft" })
      .where(eq(assets.id, assetId));
    await writeAudit(tx, {
      userId: user.id,
      campaignId,
      action: "Asset regenerated",
      details: describe(asset),
    });
  });
}

export async function approveAsset(user: User, assetId: string) {
  await db.transaction(async (tx) => {
    const asset = await lockAsset(tx, assetId);
    if (asset.status === "approved") throw new AppError(409, "This asset is already approved.");

    const issues = checkContent(asset.content);
    if (issues.length > 0) {
      throw new AppError(422, "Fix these problems before approving.", issues);
    }
    await tx.update(assets).set({ status: "approved" }).where(eq(assets.id, assetId));
    await writeAudit(tx, {
      userId: user.id,
      campaignId: asset.campaignId,
      action: "Asset approved",
      details: getAssetLabel(asset.content),
    });
  });
}
