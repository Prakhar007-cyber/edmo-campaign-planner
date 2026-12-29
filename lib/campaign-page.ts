import { notFound } from "next/navigation";
import { z } from "zod";
import type { Campaign } from "@/db/schema";
import { requireMarketingPage } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { getCampaign } from "@/lib/services/brief";

export async function loadCampaignPage(params: Promise<{ campaignId: string }>): Promise<Campaign> {
  await requireMarketingPage();
  const { campaignId } = await params;
  if (!z.uuid().safeParse(campaignId).success) notFound();

  try {
    return await getCampaign(campaignId);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
}
