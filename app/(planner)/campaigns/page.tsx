import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { CampaignStatus } from "@/db/schema";
import { requireMarketingPage } from "@/lib/auth";
import { formatEventDate, formatMoney } from "@/lib/format";
import { listCampaigns } from "@/lib/services/brief";

const NEXT_STEP: Record<CampaignStatus, { label: string; path: string }> = {
  planning: { label: "Choose a plan", path: "plan" },
  drafting: { label: "Review drafts", path: "drafts" },
  launched: { label: "Launched", path: "launch" },
};

export default async function CampaignsPage() {
  // Checked in every page too, because Next.js can re-render a page without its layout.
  await requireMarketingPage();
  const campaigns = await listCampaigns();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Campaigns</h1>
        <Link href="/campaigns/new" className={buttonVariants({ size: "lg" })}>
          New campaign
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-10 text-center">
          <p className="font-medium">No campaigns yet</p>
          <p className="text-muted-foreground">Create one from an event brief to get started.</p>
        </div>
      ) : (
        <ul className="divide-y rounded-xl border bg-background">
          {campaigns.map(({ id, title, program, eventDate, budget, status }) => (
            <li key={id}>
              <Link
                href={`/campaigns/${id}/${NEXT_STEP[status].path}`}
                className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="font-medium break-words">{title}</p>
                  <p className="text-sm text-muted-foreground">
                    {program}, {formatEventDate(eventDate)}, {formatMoney(budget)} budget
                  </p>
                </div>
                <Badge variant={status === "launched" ? "default" : "secondary"}>
                  {NEXT_STEP[status].label}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
