import { z } from "zod";
import { CHANNEL_INFO, CHANNELS } from "@/lib/channels";

export const FORM_FIELDS = {
  first_name: "First name",
  last_name: "Last name",
  email: "Email",
  phone: "Phone",
  email_consent: "Email consent",
} as const;

export type FormField = keyof typeof FORM_FIELDS;

const requiredText = z
  .string()
  .trim()
  .min(1, "This field cannot be empty.")
  .max(2000, "Use 2,000 characters or fewer.");

const adSchema = z.object({
  type: z.literal("ad"),
  channel: z.enum(CHANNELS),
  headline: requiredText,
  body: requiredText,
});

const landingPageSchema = z.object({
  type: z.literal("landing_page"),
  headline: requiredText,
  subheadline: requiredText,
  body: requiredText,
  buttonLabel: requiredText,
});

const formSchema = z.object({
  type: z.literal("form"),
  title: requiredText,
  intro: requiredText,
  fields: z.array(z.enum(Object.keys(FORM_FIELDS) as FormField[])),
  consentText: requiredText,
  buttonLabel: requiredText,
});

export const assetContentSchema = z.discriminatedUnion("type", [
  adSchema,
  landingPageSchema,
  formSchema,
]);

export type AdContent = z.infer<typeof adSchema>;
export type LandingPageContent = z.infer<typeof landingPageSchema>;
export type FormContent = z.infer<typeof formSchema>;
export type AssetContent = z.infer<typeof assetContentSchema>;

export function getAssetLabel(content: AssetContent): string {
  switch (content.type) {
    case "ad":
      return `${CHANNEL_INFO[content.channel].label} copy`;
    case "landing_page":
      return "Landing page";
    case "form":
      return "Registration form";
  }
}
