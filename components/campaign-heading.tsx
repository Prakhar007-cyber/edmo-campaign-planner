import { Stepper, type StepName } from "@/components/stepper";
import type { Campaign } from "@/db/schema";
import { EVENT_TYPES } from "@/lib/brief";
import { formatEventDate, formatEventTime } from "@/lib/format";

export function CampaignHeading({ campaign, step }: { campaign: Campaign; step: StepName }) {
  return (
    <div className="mb-6 space-y-5">
      <div>
        <h1 className="text-2xl font-semibold break-words">{campaign.title}</h1>
        <p className="text-muted-foreground">
          {EVENT_TYPES[campaign.eventType]} for {campaign.program},{" "}
          {formatEventDate(campaign.eventDate)} at {formatEventTime(campaign.eventTime)}
        </p>
      </div>
      <Stepper campaign={campaign} current={step} />
    </div>
  );
}
