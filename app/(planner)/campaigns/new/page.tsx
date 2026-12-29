import { BriefForm } from "@/components/brief-form";
import { Stepper } from "@/components/stepper";
import { Card, CardContent } from "@/components/ui/card";
import { requireMarketingPage } from "@/lib/auth";

export default async function NewCampaignPage() {
  await requireMarketingPage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">New campaign</h1>
        <p className="text-muted-foreground">
          Describe the event. You will get campaign options to choose from.
        </p>
      </div>
      <Stepper current="Brief" />
      <Card>
        <CardContent>
          <BriefForm />
        </CardContent>
      </Card>
    </div>
  );
}
