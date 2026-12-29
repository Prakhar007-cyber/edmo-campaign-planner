import Link from "next/link";
import { CampaignHeading } from "@/components/campaign-heading";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AUDIENCES, EVENT_TYPES } from "@/lib/brief";
import { loadCampaignPage } from "@/lib/campaign-page";
import { formatEventDate, formatEventTime, formatMoney } from "@/lib/format";

export default async function BriefPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const campaign = await loadCampaignPage(params);
  const rows = [
    ["Event type", EVENT_TYPES[campaign.eventType]],
    ["Program", campaign.program],
    ["Title", campaign.title],
    ["Date and time", `${formatEventDate(campaign.eventDate)} at ${formatEventTime(campaign.eventTime)}`],
    ["Audience", AUDIENCES[campaign.audience]],
    ["Registration goal", campaign.registrationGoal.toLocaleString("en-US")],
    ["Paid budget", formatMoney(campaign.budget)],
  ];

  return (
    <>
      <CampaignHeading campaign={campaign} step="Brief" />
      <Card>
        <CardContent className="space-y-5">
          <dl className="grid gap-4 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">
            The plan is built from this brief, so it cannot be changed. To use different details,
            create a new campaign.
          </p>
          <Link href={`/campaigns/${campaign.id}/plan`} className={buttonVariants({ size: "lg" })}>
            Go to plan
          </Link>
        </CardContent>
      </Card>
    </>
  );
}
