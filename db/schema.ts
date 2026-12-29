import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { AssetContent } from "@/lib/asset-content";
import type { Audience, EventType } from "@/lib/brief";
import type { Channel } from "@/lib/channels";

export type Role = "marketing" | "advisor";
export type CampaignStatus = "planning" | "drafting" | "launched";
export type AssetStatus = "draft" | "approved";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<Role>().notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventType: text("event_type").$type<EventType>().notNull(),
  program: text("program").notNull(),
  title: text("title").notNull(),
  eventDate: date("event_date").notNull(),
  eventTime: text("event_time").notNull(),
  audience: text("audience").$type<Audience>().notNull(),
  registrationGoal: integer("registration_goal").notNull(),
  budget: integer("budget").notNull(),
  status: text("status").$type<CampaignStatus>().notNull().default("planning"),
  createdBy: uuid("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  launchedAt: timestamp("launched_at", { withTimezone: true }),
});

export const planOptions = pgTable("plan_options", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id),
  channel: text("channel").$type<Channel>().notNull(),
  audience: text("audience").notNull(),
  reason: text("reason").notNull(),
  budget: integer("budget").notNull(),
  selected: boolean("selected").notNull().default(true),
});

export const assets = pgTable("assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id),
  // Empty for the landing page and form, which belong to the whole campaign.
  optionId: uuid("option_id").references(() => planOptions.id),
  content: jsonb("content").$type<AssetContent>().notNull(),
  status: text("status").$type<AssetStatus>().notNull().default("draft"),
  variant: integer("variant").notNull().default(0),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id),
  action: text("action").notNull(),
  details: text("details").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type PlanOption = typeof planOptions.$inferSelect;
export type Asset = typeof assets.$inferSelect;
