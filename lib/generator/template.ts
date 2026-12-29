import type { AdContent, FormContent, LandingPageContent } from "@/lib/asset-content";
import { EVENT_TYPES, type Brief } from "@/lib/brief";
import { CHANNEL_INFO, type Channel } from "@/lib/channels";
import { formatEventDate, formatEventTime } from "@/lib/format";
import type { TextGenerator } from "@/lib/generator/types";

type AdText = { headline: string; body: string };

function adHeadlines({ program, eventType }: Brief, limit: number): string[] {
  const event = EVENT_TYPES[eventType];
  // Long program names do not fit every channel, so each headline has a short fallback.
  const fit = (text: string, fallback: string) => (text.length <= limit ? text : fallback);
  return [
    fit(`${program} ${event}`, `${event}: Register Now`),
    fit(`Explore ${program}`, "Explore Your Next Program"),
    fit(`Questions About ${program}?`, "Meet Connected University"),
  ];
}

function adBodies(channel: Channel, brief: Brief): string[] {
  const { program, title } = brief;
  const event = EVENT_TYPES[brief.eventType].toLowerCase();
  const date = formatEventDate(brief.eventDate);
  const time = formatEventTime(brief.eventTime);

  switch (channel) {
    case "google_search":
      return [
        `Join our ${event} on ${date}. Learn about courses, costs and deadlines.`,
        `Meet faculty and ask questions on ${date}. Free to attend. Save your spot.`,
        `See if the program fits your goals. Free ${event} on ${date}.`,
      ];
    case "linkedin":
      return [
        `Thinking about your next step? Meet the ${program} faculty at our ${event} on ${date}.`,
        `How would ${program} fit around your work? Bring your questions on ${date}.`,
        `Courses, costs and schedule for ${program}, explained in one ${event} on ${date}.`,
      ];
    case "meta":
      return [
        `Curious about ${program}? Join our free ${event} on ${date}.`,
        `Meet students and faculty from ${program}. See you on ${date}!`,
        `Got questions about ${program}? Get answers on ${date}.`,
      ];
    case "retargeting":
      return [
        `Still thinking about ${program}? Join us on ${date}.`,
        `You looked at ${program}. Now ask us anything on ${date}.`,
        `Spots are open for our ${program} ${event} on ${date}.`,
      ];
    case "email":
      return [
        `Hi there,\n\nYou asked us about ${program}. Join "${title}" on ${date} at ${time} to hear about courses, costs and deadlines.\n\nConnected University Admissions\nadmissions@example.edu`,
        `Hello,\n\nWe are hosting "${title}" on ${date} at ${time}. Faculty from ${program} will answer your questions live.\n\nConnected University Admissions\nadmissions@example.edu`,
        `Hi,\n\nStill comparing programs? "${title}" is a simple way to learn about ${program}. It is on ${date} at ${time} and free to attend.\n\nConnected University Admissions\nadmissions@example.edu`,
      ];
    case "organic":
      return [
        `Mark your calendar: ${title}, ${date} at ${time}. Tag a friend who is interested in ${program}.`,
        `What do you want to know about ${program}? Ask our faculty on ${date} at ${time}.`,
        `Save the date! Our ${program} ${event} is on ${date} at ${time}. Everyone is welcome.`,
      ];
  }
}

function adVariants(channel: Channel, brief: Brief): AdText[] {
  const bodies = adBodies(channel, brief);
  return adHeadlines(brief, CHANNEL_INFO[channel].headlineLimit).map((headline, index) => ({
    headline,
    body: bodies[index],
  }));
}

function landingPageVariants(brief: Brief): Omit<LandingPageContent, "type">[] {
  const { program, title } = brief;
  const event = EVENT_TYPES[brief.eventType].toLowerCase();
  return [
    {
      headline: title,
      subheadline: `A free ${event} for people exploring ${program}.`,
      body: "Learn how the program works, what it costs and how to apply. Faculty and admissions staff will answer your questions.",
      buttonLabel: "Save my spot",
    },
    {
      headline: `Get to know ${program}`,
      subheadline: `Join "${title}", hosted by Connected University.`,
      body: "Hear from faculty about the courses and weekly schedule. Then talk to admissions about deadlines and financial aid options.",
      buttonLabel: "Register for free",
    },
    {
      headline: `Is ${program} right for you?`,
      subheadline: `Find out at our free ${event}.`,
      body: "Bring your questions about coursework, time commitment, costs and applications. You will leave with a clear list of next steps.",
      buttonLabel: "Join the event",
    },
  ];
}

function formVariants(brief: Brief): Pick<FormContent, "title" | "intro" | "buttonLabel">[] {
  const date = formatEventDate(brief.eventDate);
  return [
    {
      title: `Register for ${brief.title}`,
      intro: `Fill in your details to join us on ${date}.`,
      buttonLabel: "Register",
    },
    {
      title: "Save your spot",
      intro: `Tell us where to send your ${brief.program} event details.`,
      buttonLabel: "Save my spot",
    },
    {
      title: `Join us on ${date}`,
      intro: "It takes less than a minute to register.",
      buttonLabel: "Join the event",
    },
  ];
}

function pick<T>(variants: T[], variant: number): T {
  return variants[variant % variants.length];
}

export const templateGenerator: TextGenerator = {
  async generate(brief, request, variant) {
    switch (request.type) {
      case "ad": {
        const text = pick(adVariants(request.channel, brief), variant);
        return { type: "ad", channel: request.channel, ...text } satisfies AdContent;
      }
      case "landing_page":
        return { type: "landing_page", ...pick(landingPageVariants(brief), variant) };
      case "form":
        return {
          type: "form",
          ...pick(formVariants(brief), variant),
          fields: ["first_name", "last_name", "email", "phone", "email_consent"],
          consentText:
            "I agree to receive emails from Connected University about this event and its programs.",
        };
    }
  },
};
