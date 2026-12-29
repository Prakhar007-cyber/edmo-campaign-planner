import { describe, expect, it } from "vitest";
import type { AdContent, FormContent } from "@/lib/asset-content";
import { checkContent, hasPromise } from "@/lib/checks";

const ad: AdContent = {
  type: "ad",
  channel: "google_search",
  headline: "Online MBA Webinar",
  body: "Learn about courses and costs.",
};

const form: FormContent = {
  type: "form",
  title: "Register",
  intro: "Join us.",
  fields: ["email", "email_consent"],
  consentText: "I agree to receive emails.",
  buttonLabel: "Register",
};

const fieldsWithIssues = (content: AdContent | FormContent) =>
  checkContent(content).map(({ field }) => field);

describe("character limits", () => {
  it("allows a Google headline of exactly 30 and blocks 31", () => {
    expect(fieldsWithIssues({ ...ad, headline: "a".repeat(30) })).toEqual([]);
    expect(fieldsWithIssues({ ...ad, headline: "a".repeat(31) })).toEqual(["headline"]);
  });

  it("allows a Google description of exactly 90 and blocks 91", () => {
    expect(fieldsWithIssues({ ...ad, body: "a".repeat(90) })).toEqual([]);
    expect(fieldsWithIssues({ ...ad, body: "a".repeat(91) })).toEqual(["body"]);
  });

  it("uses the limit of the ad's own channel", () => {
    expect(fieldsWithIssues({ ...ad, channel: "linkedin", headline: "a".repeat(31) })).toEqual([]);
  });

  it("says how long the text is and what the limit is", () => {
    const [issue] = checkContent({ ...ad, headline: "a".repeat(35) });
    expect(issue.message).toBe("Headline is 35 characters. The limit is 30.");
  });
});

describe("promises", () => {
  it.each([
    "Guaranteed admission for all",
    "Your admission is guaranteed",
    "GUARANTEED\nADMISSION",
    "You will get a job",
    "You’ll definitely land a new career",
    "We promise you a job after graduation",
    "100% placement",
  ])("blocks: %s", (text) => {
    expect(hasPromise(text)).toBe(true);
  });

  it.each([
    "Talk to our admissions team",
    "Learn about career options",
    "A 100% online degree",
    "A promising career starts with good questions",
    "You will meet the faculty",
  ])("allows: %s", (text) => {
    expect(hasPromise(text)).toBe(false);
  });

  it("checks every text field, not only ads", () => {
    expect(fieldsWithIssues({ ...form, intro: "Guaranteed admission" })).toEqual(["intro"]);
  });
});

describe("email consent", () => {
  it("passes with the consent field and fails without it", () => {
    expect(fieldsWithIssues(form)).toEqual([]);
    expect(fieldsWithIssues({ ...form, fields: ["email"] })).toEqual(["fields"]);
  });
});
