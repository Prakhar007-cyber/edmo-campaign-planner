import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// Neon closes idle connections when it scales to zero. Without a handler, that would crash Node.
pool.on("error", (error) => console.error("Idle database connection closed.", error));
// Lets Vercel close idle connections before it pauses the function. Does nothing elsewhere.
attachDatabasePool(pool);

export const db = drizzle(pool);

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
