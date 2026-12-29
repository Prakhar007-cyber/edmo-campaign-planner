import { z } from "zod";
import { assetContentSchema } from "@/lib/asset-content";
import { AUDIENCES, EVENT_TYPES, type Brief } from "@/lib/brief";
import { CHANNEL_INFO } from "@/lib/channels";
import { formatEventDate, formatEventTime } from "@/lib/format";
import type { AssetRequest, TextGenerator } from "@/lib/generator/types";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";
const TIMEOUT_MS = 10_000;

const responseSchema = z.object({
  candidates: z
    .array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string() })).min(1) }) }))
    .min(1),
});

function describeOutput(request: AssetRequest): string {
  switch (request.type) {
    case "ad": {
      const info = CHANNEL_INFO[request.channel];
      return `a ${info.label} ad as JSON with keys "headline" (max ${info.headlineLimit} characters) and "body" (max ${info.bodyLimit} characters)`;
    }
    case "landing_page":
      return 'landing page copy as JSON with keys "headline", "subheadline", "body" and "buttonLabel"';
    case "form":
      return 'registration form copy as JSON with keys "title", "intro", "consentText" (agreeing to receive emails) and "buttonLabel"';
  }
}

function buildPrompt(brief: Brief, request: AssetRequest, variant: number): string {
  return [
    `Write ${describeOutput(request)}. Every value is a plain string.`,
    "The university is Connected University. Use only example.edu addresses.",
    "Never promise or guarantee admission, jobs, salary or any other outcome.",
    `This is version ${variant + 1}. Use a different angle from earlier versions.`,
    `Event: ${EVENT_TYPES[brief.eventType]} called "${brief.title}"`,
    `Program: ${brief.program}`,
    `Audience: ${AUDIENCES[brief.audience]}`,
    `When: ${formatEventDate(brief.eventDate)} at ${formatEventTime(brief.eventTime)}`,
  ].join("\n");
}

async function callGemini(prompt: string): Promise<unknown> {
  const response = await fetch(GEMINI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Gemini returned status ${response.status}`);

  const { candidates } = responseSchema.parse(await response.json());
  return JSON.parse(candidates[0].content.parts[0].text);
}

export const geminiGenerator: TextGenerator = {
  async generate(brief, request, variant) {
    const text = z.record(z.string(), z.unknown()).parse(await callGemini(buildPrompt(brief, request, variant)));
    // Gemini writes only the words. The form fields are fixed, so consent is always included.
    const fields = ["first_name", "last_name", "email", "phone", "email_consent"];
    return assetContentSchema.parse({ ...text, ...request, fields });
  },
};
