import { describe, expect, it } from "vitest";
import { AUDIENCES, EVENT_TYPES, type Audience, type EventType } from "@/lib/brief";
import { estimateRegistrations } from "@/lib/channels";
import { recommendOptions } from "@/lib/recommendations";
import { brief } from "./helpers/campaign";

const today = new Date("2026-01-01");

describe("recommendOptions", () => {
  it("always gives 4 to 6 options that fit the budget", () => {
    for (const audience of Object.keys(AUDIENCES) as Audience[]) {
      for (const eventType of Object.keys(EVENT_TYPES) as EventType[]) {
        for (const budget of [100, 1999, 4000]) {
          for (const eventDate of ["2026-01-02", "2026-06-01"]) {
            const options = recommendOptions({ ...brief, audience, eventType, budget, eventDate }, today);
            const total = options.reduce((sum, option) => sum + option.budget, 0);
            expect(options.length).toBeGreaterThanOrEqual(4);
            expect(options.length).toBeLessThanOrEqual(6);
            expect(total).toBeLessThanOrEqual(budget);
          }
        }
      }
    }
  });

  it("changes with the brief", () => {
    const channelsFor = (changes: Partial<typeof brief>) =>
      recommendOptions({ ...brief, ...changes }, today).map(({ channel }) => channel);

    expect(channelsFor({})).toContain("linkedin");
    expect(channelsFor({ budget: 1000 })).not.toContain("linkedin");
    expect(channelsFor({ audience: "high_school_students" })).not.toContain("linkedin");
    expect(channelsFor({ eventDate: "2026-01-05" })).not.toContain("organic");
  });
});

describe("estimateRegistrations", () => {
  it("rounds down to whole registrations", () => {
    expect(estimateRegistrations("google_search", 79)).toBe(1);
    expect(estimateRegistrations("google_search", 80)).toBe(2);
  });
});
