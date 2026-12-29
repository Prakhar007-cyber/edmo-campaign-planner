import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { db } from "@/db";
import { seedUsers } from "@/db/seed";

async function setup() {
  // Neon recommends a direct connection for migrations, not the pooled one the app uses.
  const directPool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED });
  await migrate(drizzle(directPool), { migrationsFolder: "./db/migrations" });
  await directPool.end();

  await seedUsers();
  await db.$client.end();
  console.log("Database is ready.");
}

setup().catch((error) => {
  console.error(error);
  process.exit(1);
});
