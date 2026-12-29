import type { Campaign, User } from "@/db/schema";
import type { Brief } from "@/lib/brief";
import { createCampaign } from "@/lib/services/brief";
import { approvePlan } from "@/lib/services/plan";

export const brief: Brief = {
  eventType: "webinar",
  program: "Online MBA",
  title: "Meet the Online MBA",
  eventDate: "2099-01-14",
  eventTime: "18:00",
  audience: "working_professionals",
  registrationGoal: 100,
  budget: 4000,
};

export async function createApprovedPlan(user: User): Promise<Campaign> {
  const campaign = await createCampaign(user, brief);
  await approvePlan(user, campaign.id);
  return campaign;
}
