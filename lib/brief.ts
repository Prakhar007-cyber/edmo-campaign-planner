import { z } from "zod";

export const EVENT_TYPES = {
  webinar: "Webinar",
  info_session: "Info Session",
  open_house: "Open House",
  campus_tour: "Campus Tour",
} as const;

export const AUDIENCES = {
  working_professionals: "Working professionals",
  recent_graduates: "Recent graduates",
  high_school_students: "High school students",
  international_students: "International students",
} as const;

export type EventType = keyof typeof EVENT_TYPES;
export type Audience = keyof typeof AUDIENCES;

function isTodayOrLater(date: string): boolean {
  return date >= new Date().toISOString().slice(0, 10);
}

export const briefSchema = z.object({
  eventType: z.enum(Object.keys(EVENT_TYPES) as EventType[], "Choose an event type."),
  program: z.string().trim().min(2, "Enter the program name.").max(60, "Use 60 characters or fewer."),
  title: z.string().trim().min(5, "Enter a title of at least 5 characters.").max(80, "Use 80 characters or fewer."),
  eventDate: z.iso.date("Choose a date.").refine(isTodayOrLater, "The date cannot be in the past."),
  eventTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time."),
  audience: z.enum(Object.keys(AUDIENCES) as Audience[], "Choose an audience."),
  registrationGoal: z.coerce
    .number("Enter a number.")
    .int("Use a whole number.")
    .min(1, "The goal must be at least 1.")
    .max(100_000, "The goal must be 100,000 or less."),
  budget: z.coerce
    .number("Enter a number.")
    .int("Use whole dollars.")
    .min(100, "The budget must be at least $100.")
    .max(1_000_000, "The budget must be $1,000,000 or less."),
});

export type Brief = z.infer<typeof briefSchema>;
