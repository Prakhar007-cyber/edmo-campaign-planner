import { isDeepStrictEqual } from "node:util";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  assets,
  campaigns,
  planOptions,
  type Campaign,
  type PlanOption,
  type User,
} from "@/db/schema";
import { CHANNEL_INFO } from "@/lib/channels";
import { AppError } from "@/lib/errors";
import { formatMoney } from "@/lib/format";
import { generateContent } from "@/lib/generator";
import { getPlanProblem, getPlanTotals, type PlanChanges } from "@/lib/plan";
import { writeAudit } from "@/lib/services/audit";
import { getCampaign, lockCampaign, requireStatus } from "@/lib/services/brief";

export async function getPlanOptions(campaignId: string): Promise<PlanOption[]> {
  return db
    .select()
    .from(planOptions)
    .where(eq(planOptions.campaignId, campaignId))
    .orderBy(asc(planOptions.channel));
}

function describeChange(before: PlanOption, after: PlanChanges[number]): string | null {
  const parts: string[] = [];
  if (before.budget !== after.budget) {
    parts.push(`budget ${formatMoney(before.budget)} to ${formatMoney(after.budget)}`);
  }
  if (before.selected !== after.selected) {
    parts.push(after.selected ? "selected" : "deselected");
  }
  return parts.length ? `${CHANNEL_INFO[before.channel].label}: ${parts.join(", ")}` : null;
}

export async function savePlan(user: User, campaignId: string, changes: PlanChanges) {
  await db.transaction(async (tx) => {
    await lockCampaign(tx, campaignId, "planning");
    const options = await tx
      .select()
      .from(planOptions)
      .where(eq(planOptions.campaignId, campaignId));

    const details: string[] = [];
    for (const change of changes) {
      const option = options.find(({ id }) => id === change.id);
      if (!option) throw new AppError(400, "This option is not part of the campaign.");

      const description = describeChange(option, change);
      if (!description) continue;
      details.push(description);
      await tx
        .update(planOptions)
        .set({ budget: change.budget, selected: change.selected })
        .where(eq(planOptions.id, option.id));
    }

    if (details.length > 0) {
      await writeAudit(tx, {
        userId: user.id,
        campaignId,
        action: "Plan edited",
        details: details.join("; "),
      });
    }
  });
}

function requireValidPlan(options: PlanOption[], budget: number): PlanOption[] {
  const problem = getPlanProblem(options, budget);
  if (problem) throw new AppError(422, problem);
  return options.filter((option) => option.selected);
}

async function generateDrafts(campaign: Campaign, options: PlanOption[]) {
  return Promise.all([
    ...options.map(async ({ id, channel }) => ({
      campaignId: campaign.id,
      optionId: id,
      content: await generateContent(campaign, { type: "ad", channel }, 0),
    })),
    ...(["landing_page", "form"] as const).map(async (type) => ({
      campaignId: campaign.id,
      optionId: null,
      content: await generateContent(campaign, { type }, 0),
    })),
  ]);
}

export async function approvePlan(user: User, campaignId: string) {
  const campaign = await getCampaign(campaignId);
  requireStatus(campaign, "planning");
  const selected = requireValidPlan(await getPlanOptions(campaignId), campaign.budget);

  // Text is generated before the transaction, so a slow Gemini call never holds a lock.
  const drafts = await generateDrafts(campaign, selected);

  await db.transaction(async (tx) => {
    await lockCampaign(tx, campaignId, "planning");
    const current = await tx
      .select()
      .from(planOptions)
      .where(eq(planOptions.campaignId, campaignId))
      .orderBy(asc(planOptions.channel));
    if (!isDeepStrictEqual(requireValidPlan(current, campaign.budget), selected)) {
      throw new AppError(409, "The plan changed while it was being approved. Please try again.");
    }

    await tx.insert(assets).values(drafts);
    await tx.update(campaigns).set({ status: "drafting" }).where(eq(campaigns.id, campaignId));

    const totals = getPlanTotals(selected);
    await writeAudit(tx, {
      userId: user.id,
      campaignId,
      action: "Plan approved",
      details: `${totals.count} options, ${formatMoney(totals.budget)}`,
    });
  });
}
