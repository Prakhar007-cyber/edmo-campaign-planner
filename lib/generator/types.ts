import type { AssetContent } from "@/lib/asset-content";
import type { Brief } from "@/lib/brief";
import type { Channel } from "@/lib/channels";

export type AssetRequest =
  | { type: "ad"; channel: Channel }
  | { type: "landing_page" }
  | { type: "form" };

export interface TextGenerator {
  // A different variant number must give different text.
  generate(brief: Brief, request: AssetRequest, variant: number): Promise<AssetContent>;
}
