import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { POST as createCampaignRoute } from "@/app/api/campaigns/route";
import type { Campaign, User } from "@/db/schema";
import { listAuditLogs } from "@/lib/services/audit";
import { createCampaign, getCampaign } from "@/lib/services/brief";
import { approvePlan, getPlanOptions, savePlan } from "@/lib/services/plan";
import { brief } from "./helpers/campaign";
import { clearCampaigns, setupDatabase } from "./helpers/database";
import { loginAs } from "./helpers/session";

let user: User;
let campaign: Campaign;

beforeAll(setupDatabase);
beforeEach(async () => {
  await clearCampaigns();
  user = await loginAs("marketing");
  campaign = await createCampaign(user, brief);
});

describe("brief API", () => {
  it("rejects an invalid brief and names the bad field", async () => {
    const request = new Request("http://test", {
      method: "POST",
      body: JSON.stringify({ ...brief, eventDate: "2020-01-01" }),
    });
    const response = await createCampaignRoute(request, { params: Promise.resolve(undefined) });
    expect(response.status).toBe(400);
    expect((await response.json()).issues[0].field).toBe("eventDate");
  });
});

describe("plan approval", () => {
  it("is blocked when nothing is selected", async () => {
    const options = await getPlanOptions(campaign.id);
    await savePlan(user, campaign.id, options.map((option) => ({ ...option, selected: false })));
    await expect(approvePlan(user, campaign.id)).rejects.toMatchObject({ status: 422 });
    expect((await getCampaign(campaign.id)).status).toBe("planning");
  });

  it("is blocked when the total is over the budget", async () => {
    const [option] = await getPlanOptions(campaign.id);
    await savePlan(user, campaign.id, [{ ...option, budget: 4001 }]);
    await expect(approvePlan(user, campaign.id)).rejects.toMatchObject({ status: 422 });
  });

  it("locks the plan", async () => {
    const [option] = await getPlanOptions(campaign.id);
    await approvePlan(user, campaign.id);
    await expect(
      savePlan(user, campaign.id, [{ ...option, budget: 1 }]),
    ).rejects.toMatchObject({ status: 409 });
    await expect(approvePlan(user, campaign.id)).rejects.toMatchObject({ status: 409 });
  });

  it("writes edits and the approval to the audit log", async () => {
    const [option] = await getPlanOptions(campaign.id);
    await savePlan(user, campaign.id, [{ ...option, budget: 100 }]);
    await savePlan(user, campaign.id, [{ ...option, budget: 100 }]);
    await approvePlan(user, campaign.id);

    const logs = await listAuditLogs();
    expect(logs.map(({ action }) => action)).toEqual(["Plan approved", "Plan edited"]);
    expect(logs[0].userName).toBe(user.name);
  });
});
