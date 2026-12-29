import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Asset, Campaign, User } from "@/db/schema";
import { approveAsset, editAsset, getAssets, regenerateAsset } from "@/lib/services/assets";
import { listAuditLogs } from "@/lib/services/audit";
import { getPlanOptions } from "@/lib/services/plan";
import { createApprovedPlan } from "./helpers/campaign";
import { clearCampaigns, setupDatabase } from "./helpers/database";
import { getUser } from "./helpers/session";

let user: User;
let campaign: Campaign;
let googleAd: Asset;

async function reload(asset: Asset): Promise<Asset> {
  const assets = await getAssets(campaign.id);
  return assets.find(({ id }) => id === asset.id)!;
}

beforeAll(setupDatabase);
beforeEach(async () => {
  await clearCampaigns();
  user = await getUser("marketing");
  campaign = await createApprovedPlan(user);
  const assets = await getAssets(campaign.id);
  googleAd = assets.find(({ content }) => content.type === "ad" && content.channel === "google_search")!;
});

describe("drafts", () => {
  it("has one ad per approved option, one landing page and one form", async () => {
    const options = await getPlanOptions(campaign.id);
    const types = (await getAssets(campaign.id)).map(({ content }) => content.type);
    expect(types.filter((type) => type === "ad")).toHaveLength(options.length);
    expect(types.filter((type) => type === "landing_page")).toHaveLength(1);
    expect(types.filter((type) => type === "form")).toHaveLength(1);
  });
});

describe("asset approval", () => {
  it("is blocked when a check fails, and nothing is logged as approved", async () => {
    await editAsset(user, googleAd.id, {
      type: "ad",
      channel: "google_search",
      headline: "Guaranteed admission",
      body: "a".repeat(91),
    });
    await expect(approveAsset(user, googleAd.id)).rejects.toMatchObject({
      status: 422,
      issues: [{ field: "headline" }, { field: "body" }],
    });
    expect((await reload(googleAd)).status).toBe("draft");
    expect((await listAuditLogs()).map(({ action }) => action)).not.toContain("Asset approved");
  });

  it("is reset by an edit", async () => {
    await approveAsset(user, googleAd.id);
    expect((await reload(googleAd)).status).toBe("approved");
    await editAsset(user, googleAd.id, googleAd.content);
    expect((await reload(googleAd)).status).toBe("draft");
  });

  it("is reset by regenerating, which gives different text", async () => {
    await approveAsset(user, googleAd.id);
    await regenerateAsset(user, googleAd.id);
    const asset = await reload(googleAd);
    expect(asset.status).toBe("draft");
    expect(asset.content).not.toEqual(googleAd.content);
  });

  it("writes who did what to the audit log", async () => {
    await approveAsset(user, googleAd.id);
    await regenerateAsset(user, googleAd.id);
    const [latest, previous] = await listAuditLogs();
    expect(latest).toMatchObject({
      userName: user.name,
      action: "Asset regenerated",
      details: "Google Search copy, sent back to draft",
    });
    expect(previous).toMatchObject({ action: "Asset approved", details: "Google Search copy" });
  });
});

describe("asset editing", () => {
  it("cannot switch an ad to a channel with looser limits", async () => {
    await expect(
      editAsset(user, googleAd.id, { type: "ad", channel: "email", headline: "Hi", body: "Hi" }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
