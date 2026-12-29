import { beforeAll, describe, expect, it } from "vitest";
import { POST as approveAsset } from "@/app/api/assets/[assetId]/approve/route";
import { POST as regenerateAsset } from "@/app/api/assets/[assetId]/regenerate/route";
import { PUT as editAsset } from "@/app/api/assets/[assetId]/route";
import { POST as launch } from "@/app/api/campaigns/[campaignId]/launch/route";
import { POST as approvePlan } from "@/app/api/campaigns/[campaignId]/plan/approve/route";
import { PUT as savePlan } from "@/app/api/campaigns/[campaignId]/plan/route";
import { POST as createCampaign } from "@/app/api/campaigns/route";
import { listCampaigns } from "@/lib/services/brief";
import { SESSION_COOKIE } from "@/lib/session";
import { brief } from "./helpers/campaign";
import { setupDatabase } from "./helpers/database";
import { cookieJar, loginAs } from "./helpers/session";

const id = "00000000-0000-4000-8000-000000000000";
const params = Promise.resolve({ campaignId: id, assetId: id });

const plannerRoutes = [
  { name: "create campaign", handler: createCampaign },
  { name: "save plan", handler: savePlan },
  { name: "approve plan", handler: approvePlan },
  { name: "edit asset", handler: editAsset },
  { name: "approve asset", handler: approveAsset },
  { name: "regenerate asset", handler: regenerateAsset },
  { name: "launch", handler: launch },
];

function briefRequest() {
  return new Request("http://test", { method: "POST", body: JSON.stringify(brief) });
}

beforeAll(setupDatabase);

describe("planner API access", () => {
  it.each(plannerRoutes)("$name returns 403 for an advisor", async ({ handler }) => {
    await loginAs("advisor");
    const response = await handler(briefRequest(), { params });
    expect(response.status).toBe(403);
    expect(await listCampaigns()).toHaveLength(0);
  });

  it.each(plannerRoutes)("$name returns 401 without a login", async ({ handler }) => {
    cookieJar.delete(SESSION_COOKIE);
    const response = await handler(briefRequest(), { params });
    expect(response.status).toBe(401);
  });

  it("lets a marketing user create a campaign", async () => {
    await loginAs("marketing");
    const response = await createCampaign(briefRequest(), { params: Promise.resolve(undefined) });
    expect(response.status).toBe(200);
    expect(await listCampaigns()).toHaveLength(1);
  });
});
