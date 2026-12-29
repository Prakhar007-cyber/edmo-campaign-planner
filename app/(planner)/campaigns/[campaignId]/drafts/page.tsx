import Link from "next/link";
import { redirect } from "next/navigation";
import { AssetCard } from "@/components/asset-card";
import { CampaignHeading } from "@/components/campaign-heading";
import { buttonVariants } from "@/components/ui/button";
import { loadCampaignPage } from "@/lib/campaign-page";
import { getAssets } from "@/lib/services/assets";

export default async function DraftsPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const campaign = await loadCampaignPage(params);
  if (campaign.status === "planning") redirect(`/campaigns/${campaign.id}/plan`);

  const assets = await getAssets(campaign.id);
  const approvedCount = assets.filter(({ status }) => status === "approved").length;
  const allApproved = approvedCount === assets.length;

  return (
    <>
      <CampaignHeading campaign={campaign} step="Drafts" />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-4">
        <p>
          <span className="font-semibold">
            {approvedCount} of {assets.length}
          </span>{" "}
          assets approved
        </p>
        {allApproved ? (
          <Link href={`/campaigns/${campaign.id}/launch`} className={buttonVariants({ size: "lg" })}>
            Go to launch
          </Link>
        ) : (
          <p className="text-sm text-muted-foreground">Approve every asset to launch.</p>
        )}
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {assets.map((asset) => (
          <AssetCard key={asset.id} asset={asset} campaign={campaign} />
        ))}
      </div>
    </>
  );
}
