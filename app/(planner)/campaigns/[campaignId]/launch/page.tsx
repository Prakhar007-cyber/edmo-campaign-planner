import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CampaignHeading } from "@/components/campaign-heading";
import { LaunchButton } from "@/components/launch-button";
import { Badge } from "@/components/ui/badge";
import { getAssetLabel } from "@/lib/asset-content";
import { loadCampaignPage } from "@/lib/campaign-page";
import { CHANNEL_INFO, estimateRegistrations } from "@/lib/channels";
import { formatMoney, formatTimestamp } from "@/lib/format";
import { getPlanTotals } from "@/lib/plan";
import { getAssets } from "@/lib/services/assets";
import { getPlanOptions } from "@/lib/services/plan";

export default async function LaunchPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const campaign = await loadCampaignPage(params);
  if (campaign.status === "planning") redirect(`/campaigns/${campaign.id}/plan`);

  const assets = await getAssets(campaign.id);
  const options = (await getPlanOptions(campaign.id)).filter(({ selected }) => selected);
  const totals = getPlanTotals(options);
  const allApproved = assets.every(({ status }) => status === "approved");
  const isLive = campaign.launchedAt !== null;

  return (
    <>
      <CampaignHeading campaign={campaign} step="Launch" />
      <div className="space-y-6">
        <section className="space-y-3 rounded-xl border bg-background p-5">
          {campaign.launchedAt ? (
            <>
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <CircleCheck className="size-5 text-primary" aria-hidden />
                Your campaign is live
              </h2>
              <p className="text-muted-foreground">
                Launched {formatTimestamp(campaign.launchedAt)}. This is a simulated launch.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">
                {allApproved ? "Ready to launch" : "Not ready yet"}
              </h2>
              <p className="text-muted-foreground">
                {allApproved ? (
                  "Every asset is approved. All checks run once more when you launch."
                ) : (
                  <>
                    Every asset must be approved first.{" "}
                    <Link href={`/campaigns/${campaign.id}/drafts`} className="text-primary underline">
                      Review drafts
                    </Link>
                  </>
                )}
              </p>
              <LaunchButton
                campaignId={campaign.id}
                disabled={!allApproved}
                summary={`${totals.count} channels go live with a total budget of ${formatMoney(totals.budget)}.`}
              />
            </>
          )}
        </section>

        <section className="rounded-xl border bg-background">
          <h2 className="border-b p-4 font-semibold">{isLive ? "What went live" : "Channels"}</h2>
          <ul className="divide-y">
            {options.map(({ id, channel, audience, budget }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{CHANNEL_INFO[channel].label}</p>
                  <p className="text-sm text-muted-foreground">{audience}</p>
                </div>
                <p className="text-sm tabular-nums">
                  {formatMoney(budget)}, about {estimateRegistrations(channel, budget)} registrations
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border bg-background">
          <h2 className="border-b p-4 font-semibold">Assets</h2>
          <ul className="divide-y">
            {assets.map(({ id, content, status }) => (
              <li key={id} className="flex items-center justify-between gap-2 p-4">
                {getAssetLabel(content)}
                <Badge variant={status === "approved" ? "default" : "secondary"}>
                  {isLive ? "Live" : status === "approved" ? "Approved" : "Draft"}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
