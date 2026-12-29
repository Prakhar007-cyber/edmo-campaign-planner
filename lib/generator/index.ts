import { isDeepStrictEqual } from "node:util";
import type { AssetContent } from "@/lib/asset-content";
import type { Brief } from "@/lib/brief";
import { checkContent } from "@/lib/checks";
import { geminiGenerator } from "@/lib/generator/gemini";
import { templateGenerator } from "@/lib/generator/template";
import type { AssetRequest } from "@/lib/generator/types";

export async function generateContent(
  brief: Brief,
  request: AssetRequest,
  variant: number,
  previous?: AssetContent,
): Promise<AssetContent> {
  if (process.env.GEMINI_API_KEY) {
    try {
      const content = await geminiGenerator.generate(brief, request, variant);
      const isUsable = checkContent(content).length === 0 && !isDeepStrictEqual(content, previous);
      if (isUsable) return content;
    } catch (error) {
      console.error("Gemini failed, using the template instead.", error);
    }
  }
  return templateGenerator.generate(brief, request, variant);
}
