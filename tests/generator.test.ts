import { afterEach, describe, expect, it, vi } from "vitest";
import { EVENT_TYPES, type EventType } from "@/lib/brief";
import { CHANNELS } from "@/lib/channels";
import { checkContent } from "@/lib/checks";
import { generateContent } from "@/lib/generator";
import { templateGenerator } from "@/lib/generator/template";
import type { AssetRequest } from "@/lib/generator/types";
import { brief } from "./helpers/campaign";

const requests: AssetRequest[] = [
  ...CHANNELS.map((channel) => ({ type: "ad" as const, channel })),
  { type: "landing_page" },
  { type: "form" },
];

function mockGemini(text: string) {
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ candidates: [{ content: { parts: [{ text }] } }] })),
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("template generator", () => {
  it("passes every check, even with the longest program and title", async () => {
    const longBrief = { ...brief, program: "P".repeat(60), title: "T".repeat(80), eventDate: "2099-09-30", eventTime: "12:30" };
    for (const eventType of Object.keys(EVENT_TYPES) as EventType[]) {
      for (const request of requests) {
        for (const variant of [0, 1, 2]) {
          for (const testBrief of [brief, longBrief]) {
            const content = await templateGenerator.generate({ ...testBrief, eventType }, request, variant);
            expect(checkContent(content)).toEqual([]);
          }
        }
      }
    }
  });

  it("gives different text for the next variant", async () => {
    for (const request of requests) {
      for (const variant of [0, 1, 2]) {
        const current = await templateGenerator.generate(brief, request, variant);
        const next = await templateGenerator.generate(brief, request, variant + 1);
        expect(next).not.toEqual(current);
      }
    }
  });
});

describe("Gemini", () => {
  const request: AssetRequest = { type: "ad", channel: "google_search" };

  it("is used when its output is valid", async () => {
    mockGemini(JSON.stringify({ headline: "Fresh headline", body: "Fresh body" }));
    expect(await generateContent(brief, request, 0)).toEqual({ ...request, headline: "Fresh headline", body: "Fresh body" });
  });

  it.each([
    ["invalid JSON", "not json"],
    ["a missing field", JSON.stringify({ headline: "Only a headline" })],
    ["text over the limit", JSON.stringify({ headline: "a".repeat(31), body: "ok" })],
  ])("falls back to the template on %s", async (_name, text) => {
    mockGemini(text);
    expect(await generateContent(brief, request, 0)).toEqual(await templateGenerator.generate(brief, request, 0));
  });
});
