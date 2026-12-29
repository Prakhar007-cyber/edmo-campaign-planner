import type { AdContent, AssetContent, FormContent } from "@/lib/asset-content";
import { CHANNEL_INFO } from "@/lib/channels";
import type { FieldIssue } from "@/lib/errors";

const PROMISE = String.raw`\b(guarante\w*|promised?|promises|assured?)\b`;
const OUTCOME = String.raw`\b(admission|admitted|admit|acceptance|accepted|enrollment|place|placement|degree|scholarship|visa|jobs?|careers?|salary|promotion|success|results?)\b`;

const PROMISE_PATTERNS = [
  // "guaranteed admission", "we promise you a job"
  new RegExp(`${PROMISE}[^.!?]{0,40}${OUTCOME}`, "i"),
  // "admission is guaranteed"
  new RegExp(`${OUTCOME}[^.!?]{0,40}${PROMISE}`, "i"),
  // "100% placement", but not "100% online degree"
  /\b100% (admission|acceptance|placement|job|success)/i,
  // "you will get a job", "you'll definitely be admitted"
  new RegExp(
    String.raw`\byou('ll| will)( \w+)? (get|be|land|have|receive|earn|secure)\b[^.!?]{0,30}${OUTCOME}`,
    "i",
  ),
];

export function hasPromise(text: string): boolean {
  const normalized = text.replace(/’/g, "'").replace(/\s+/g, " ");
  return PROMISE_PATTERNS.some((pattern) => pattern.test(normalized));
}

function checkLength(field: string, label: string, text: string, limit: number): FieldIssue[] {
  if (text.length <= limit) return [];
  return [
    { field, message: `${label} is ${text.length} characters. The limit is ${limit}.` },
  ];
}

function checkAdLengths({ channel, headline, body }: AdContent): FieldIssue[] {
  const info = CHANNEL_INFO[channel];
  return [
    ...checkLength("headline", info.headlineLabel, headline, info.headlineLimit),
    ...checkLength("body", info.bodyLabel, body, info.bodyLimit),
  ];
}

function checkConsent({ fields }: FormContent): FieldIssue[] {
  if (fields.includes("email_consent")) return [];
  return [{ field: "fields", message: "Add the email consent field to this form." }];
}

function checkPromises(content: AssetContent): FieldIssue[] {
  return Object.entries(content)
    .filter(([, value]) => typeof value === "string" && hasPromise(value))
    .map(([field]) => ({
      field,
      message: "Remove the promise of admission or outcomes (for example, a guaranteed place or job).",
    }));
}

export function checkContent(content: AssetContent): FieldIssue[] {
  const issues = checkPromises(content);
  if (content.type === "ad") issues.push(...checkAdLengths(content));
  if (content.type === "form") issues.push(...checkConsent(content));
  return issues;
}
