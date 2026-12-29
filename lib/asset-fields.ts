import type { AssetContent } from "@/lib/asset-content";
import { CHANNEL_INFO } from "@/lib/channels";

type TextField = { name: string; label: string; limit?: number; multiline?: boolean };

export function getTextFields(content: AssetContent): TextField[] {
  switch (content.type) {
    case "ad": {
      const info = CHANNEL_INFO[content.channel];
      return [
        { name: "headline", label: info.headlineLabel, limit: info.headlineLimit },
        { name: "body", label: info.bodyLabel, limit: info.bodyLimit, multiline: true },
      ];
    }
    case "landing_page":
      return [
        { name: "headline", label: "Headline" },
        { name: "subheadline", label: "Subheadline" },
        { name: "body", label: "Body", multiline: true },
        { name: "buttonLabel", label: "Button label" },
      ];
    case "form":
      return [
        { name: "title", label: "Title" },
        { name: "intro", label: "Intro" },
        { name: "consentText", label: "Consent text", multiline: true },
        { name: "buttonLabel", label: "Button label" },
      ];
  }
}
