import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/pglite/migrator";
import { seedUsers } from "@/db/seed";
import { testDb } from "./test-db";

export async function setupDatabase() {
  await migrate(testDb, { migrationsFolder: "./db/migrations" });
  await seedUsers();
}

export async function clearCampaigns() {
  await testDb.execute(sql`truncate campaigns cascade`);
}
