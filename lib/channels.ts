export const CHANNELS = [
  "google_search",
  "linkedin",
  "meta",
  "retargeting",
  "email",
  "organic",
] as const;

export type Channel = (typeof CHANNELS)[number];

type ChannelInfo = {
  label: string;
  costPerRegistration: number;
  headlineLabel: string;
  headlineLimit: number;
  bodyLabel: string;
  bodyLimit: number;
};

// Google's limits come from the assignment. The other limits and all costs are demo values.
export const CHANNEL_INFO: Record<Channel, ChannelInfo> = {
  google_search: {
    label: "Google Search",
    costPerRegistration: 40,
    headlineLabel: "Headline",
    headlineLimit: 30,
    bodyLabel: "Description",
    bodyLimit: 90,
  },
  linkedin: {
    label: "LinkedIn",
    costPerRegistration: 65,
    headlineLabel: "Headline",
    headlineLimit: 70,
    bodyLabel: "Intro text",
    bodyLimit: 150,
  },
  meta: {
    label: "Meta",
    costPerRegistration: 25,
    headlineLabel: "Headline",
    headlineLimit: 40,
    bodyLabel: "Primary text",
    bodyLimit: 125,
  },
  retargeting: {
    label: "Retargeting",
    costPerRegistration: 18,
    headlineLabel: "Headline",
    headlineLimit: 40,
    bodyLabel: "Primary text",
    bodyLimit: 125,
  },
  email: {
    label: "Email",
    costPerRegistration: 6,
    headlineLabel: "Subject line",
    headlineLimit: 60,
    bodyLabel: "Body",
    bodyLimit: 500,
  },
  organic: {
    label: "Organic social",
    costPerRegistration: 10,
    headlineLabel: "Headline",
    headlineLimit: 60,
    bodyLabel: "Post text",
    bodyLimit: 280,
  },
};

export function estimateRegistrations(channel: Channel, budget: number): number {
  return Math.floor(budget / CHANNEL_INFO[channel].costPerRegistration);
}
