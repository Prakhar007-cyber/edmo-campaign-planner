import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";
import { seedUsers } from "@/db/seed";

async function setup() {
  await migrate(db, { migrationsFolder: "./db/migrations" });
  await seedUsers();
  console.log("Database is ready.");
  await db.$client.end();
}

setup().catch((error) => {
  console.error(error);
  process.exit(1);
});
