import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { Campaign } from "@/db/schema";
import {
  FORM_FIELDS,
  type AdContent,
  type AssetContent,
  type FormContent,
  type LandingPageContent,
} from "@/lib/asset-content";
import { EVENT_TYPES } from "@/lib/brief";
import { formatEventDate, formatEventTime } from "@/lib/format";

const FRAME = "overflow-hidden rounded-lg border bg-background";

function GooglePreview({ content }: { content: AdContent }) {
  return (
    <div className={`${FRAME} space-y-1 p-4`}>
      <p className="text-sm font-semibold">Sponsored</p>
      <p className="text-sm text-muted-foreground">Connected University, events.example.edu</p>
      <p className="text-xl break-words text-[#1a0dab]">{content.headline}</p>
      <p className="text-sm break-words">{content.body}</p>
    </div>
  );
}

function EmailPreview({ content }: { content: AdContent }) {
  return (
    <div className={FRAME}>
      <div className="space-y-1 border-b p-4 text-sm">
        <p className="text-muted-foreground">
          From: Connected University &lt;admissions@example.edu&gt;
        </p>
        <p className="font-semibold break-words">{content.headline}</p>
      </div>
      <p className="p-4 text-sm break-words whitespace-pre-wrap">{content.body}</p>
    </div>
  );
}

function SocialPreview({ content }: { content: AdContent }) {
  return (
    <div className={FRAME}>
      <div className="flex items-center gap-3 p-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          CU
        </span>
        <div className="text-sm">
          <p className="font-semibold">Connected University</p>
          <p className="text-muted-foreground">
            {content.channel === "organic" ? "Just now" : "Sponsored"}
          </p>
        </div>
      </div>
      <p className="px-4 pb-4 text-sm break-words whitespace-pre-wrap">{content.body}</p>
      <div className="border-t bg-muted p-4">
        <p className="text-sm text-muted-foreground">events.example.edu</p>
        <p className="font-semibold break-words">{content.headline}</p>
      </div>
    </div>
  );
}

function AdPreview({ content }: { content: AdContent }) {
  if (content.channel === "google_search") return <GooglePreview content={content} />;
  if (content.channel === "email") return <EmailPreview content={content} />;
  return <SocialPreview content={content} />;
}

function PreviewButton({ label }: { label: string }) {
  return (
    <span className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
      {label}
    </span>
  );
}

function LandingPagePreview({
  content,
  campaign,
}: {
  content: LandingPageContent;
  campaign: Campaign;
}) {
  return (
    <div className={FRAME}>
      <p className="border-b bg-muted px-4 py-2 text-sm text-muted-foreground">events.example.edu</p>
      <div className="space-y-3 p-5">
        <p className="text-sm font-medium text-primary">
          {EVENT_TYPES[campaign.eventType]}, {formatEventDate(campaign.eventDate)} at{" "}
          {formatEventTime(campaign.eventTime)}
        </p>
        <p className="text-2xl font-semibold break-words">{content.headline}</p>
        <p className="break-words text-muted-foreground">{content.subheadline}</p>
        <p className="text-sm break-words whitespace-pre-wrap">{content.body}</p>
        <PreviewButton label={content.buttonLabel} />
      </div>
    </div>
  );
}

function FormPreview({ content }: { content: FormContent }) {
  const inputFields = content.fields.filter((field) => field !== "email_consent");
  return (
    <div className={`${FRAME} space-y-4 p-5`}>
      <div>
        <p className="text-lg font-semibold break-words">{content.title}</p>
        <p className="text-sm break-words text-muted-foreground">{content.intro}</p>
      </div>
      {inputFields.map((field) => (
        <div key={field} className="space-y-1.5 text-sm">
          <p className="font-medium">{FORM_FIELDS[field]}</p>
          <Input disabled aria-label={`${FORM_FIELDS[field]} (preview)`} />
        </div>
      ))}
      {content.fields.includes("email_consent") && (
        <div className="flex gap-2 text-sm">
          <Checkbox disabled aria-label="Email consent (preview)" className="mt-0.5" />
          <p className="min-w-0 break-words">{content.consentText}</p>
        </div>
      )}
      <PreviewButton label={content.buttonLabel} />
    </div>
  );
}

export function AssetPreview({ content, campaign }: { content: AssetContent; campaign: Campaign }) {
  switch (content.type) {
    case "ad":
      return <AdPreview content={content} />;
    case "landing_page":
      return <LandingPagePreview content={content} campaign={campaign} />;
    case "form":
      return <FormPreview content={content} />;
  }
}
