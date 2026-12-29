import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { assets, type Campaign, type User } from "@/db/schema";
import { approveAsset, editAsset, getAssets } from "@/lib/services/assets";
import { listAuditLogs } from "@/lib/services/audit";
import { getCampaign } from "@/lib/services/brief";
import { launchCampaign } from "@/lib/services/launch";
import { createApprovedPlan } from "./helpers/campaign";
import { clearCampaigns, setupDatabase } from "./helpers/database";
import { getUser } from "./helpers/session";

let user: User;
let campaign: Campaign;

async function approveAll() {
  for (const { id } of await getAssets(campaign.id)) await approveAsset(user, id);
}

async function launchLogs() {
  return (await listAuditLogs()).filter(({ action }) => action === "Campaign launched");
}

beforeAll(setupDatabase);
beforeEach(async () => {
  await clearCampaigns();
  user = await getUser("marketing");
  campaign = await createApprovedPlan(user);
});

describe("launch", () => {
  it("is blocked while one asset is not approved", async () => {
    await approveAll();
    const [asset] = await getAssets(campaign.id);
    await editAsset(user, asset.id, asset.content);

    await expect(launchCampaign(user, campaign.id)).rejects.toMatchObject({ status: 422 });
    expect((await getCampaign(campaign.id)).status).toBe("drafting");
    expect(await launchLogs()).toHaveLength(0);
  });

  it("runs the checks again, even on approved assets", async () => {
    await approveAll();
    const [asset] = await getAssets(campaign.id);
    // Written straight to the database, to skip the check that runs at approval.
    await db
      .update(assets)
      .set({ content: { type: "ad", channel: "google_search", headline: "a".repeat(31), body: "ok" } })
      .where(eq(assets.id, asset.id));

    await expect(launchCampaign(user, campaign.id)).rejects.toMatchObject({
      status: 422,
      issues: [{ field: "headline" }],
    });
  });

  it("works once and is logged once", async () => {
    await approveAll();
    await launchCampaign(user, campaign.id);
    await expect(launchCampaign(user, campaign.id)).rejects.toMatchObject({ status: 409 });

    const launched = await getCampaign(campaign.id);
    expect(launched.status).toBe("launched");
    expect(launched.launchedAt).not.toBeNull();
    expect(await launchLogs()).toHaveLength(1);
  });

  it("locks the assets", async () => {
    await approveAll();
    await launchCampaign(user, campaign.id);
    const [asset] = await getAssets(campaign.id);
    await expect(editAsset(user, asset.id, asset.content)).rejects.toMatchObject({ status: 409 });
  });
});
