import { requireMarketingPage } from "@/lib/auth";

export default async function CampaignsPage() {
  // Checked in every page too, because Next.js can re-render a page without its layout.
  await requireMarketingPage();

  return <h1 className="text-2xl font-semibold">Campaigns</h1>;
}
