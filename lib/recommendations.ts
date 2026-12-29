import { AUDIENCES, EVENT_TYPES, type Audience, type Brief } from "@/lib/brief";
import type { Channel } from "@/lib/channels";

export type Recommendation = {
  channel: Channel;
  audience: string;
  reason: string;
  budget: number;
};

type BudgetShares = Partial<Record<Channel, number>>;

const DAY_MS = 24 * 60 * 60 * 1000;
const LINKEDIN_MIN_BUDGET = 2000;
const ORGANIC_MIN_DAYS = 14;

// How the budget is split for each audience. A channel that is not listed is not recommended.
const SHARES_BY_AUDIENCE: Record<Audience, BudgetShares> = {
  working_professionals: { google_search: 30, linkedin: 30, meta: 10, retargeting: 12, email: 12, organic: 6 },
  recent_graduates: { google_search: 30, linkedin: 15, meta: 25, retargeting: 12, email: 12, organic: 6 },
  high_school_students: { google_search: 20, meta: 45, retargeting: 15, email: 10, organic: 10 },
  international_students: { google_search: 35, meta: 30, retargeting: 12, email: 12, organic: 11 },
};

function daysUntil(eventDate: string, today: Date): number {
  return (new Date(eventDate).getTime() - today.getTime()) / DAY_MS;
}

function isInPerson(brief: Brief): boolean {
  return brief.eventType === "open_house" || brief.eventType === "campus_tour";
}

function chooseShares(brief: Brief, today: Date): BudgetShares {
  const shares = { ...SHARES_BY_AUDIENCE[brief.audience] };

  if (brief.budget < LINKEDIN_MIN_BUDGET) delete shares.linkedin;
  if (daysUntil(brief.eventDate, today) < ORGANIC_MIN_DAYS) delete shares.organic;
  // In-person events draw mostly on people who already know the university.
  if (isInPerson(brief) && shares.email) shares.email *= 2;

  return shares;
}

function describe(channel: Channel, brief: Brief): { audience: string; reason: string } {
  const people = AUDIENCES[brief.audience];
  const event = EVENT_TYPES[brief.eventType].toLowerCase();
  const area = isInPerson(brief) ? "within 50 miles of campus" : "across the US";

  switch (channel) {
    case "google_search":
      return {
        audience: `People searching for ${brief.program} and similar programs ${area}`,
        reason: `Searchers already want a program like this, so they are the most likely to register for a ${event}.`,
      };
    case "linkedin":
      return {
        audience: `${people} ${area}, targeted by job title and industry`,
        reason: `Job and education targeting reaches the right people for ${brief.program}. It costs more per registration.`,
      };
    case "meta":
      return {
        audience: `${people} ${area} with education interests`,
        reason: `Low-cost reach on Facebook and Instagram to make ${people.toLowerCase()} aware of the ${event}.`,
      };
    case "retargeting":
      return {
        audience: `Visitors to the ${brief.program} page in the last 30 days`,
        reason: "These people already showed interest, so a reminder is cheaper than finding someone new.",
      };
    case "email":
      return {
        audience: `Past inquiries who agreed to email about ${brief.program}`,
        reason: isInPerson(brief)
          ? "The cheapest channel. It gets a larger share because in-person events rely on people who know us."
          : "The cheapest channel, because these contacts already know Connected University.",
      };
    case "organic":
      return {
        audience: "Followers, alumni and student groups",
        reason: "There are at least two weeks for posts to be shared. The budget covers design and scheduling.",
      };
  }
}

export function recommendOptions(brief: Brief, today: Date): Recommendation[] {
  const shares = Object.entries(chooseShares(brief, today)) as [Channel, number][];
  const totalShares = shares.reduce((sum, [, share]) => sum + share, 0);

  return shares.map(([channel, share]) => ({
    channel,
    ...describe(channel, brief),
    budget: Math.floor((brief.budget * share) / totalShares),
  }));
}
