import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type Role, type User } from "@/db/schema";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";

const values = new Map<string, string>();

export const cookieJar = {
  get: (name: string) => {
    const value = values.get(name);
    return value === undefined ? undefined : { name, value };
  },
  set: (name: string, value: string) => values.set(name, value),
  delete: (name: string) => values.delete(name),
};

export async function getUser(role: Role): Promise<User> {
  const [user] = await db.select().from(users).where(eq(users.role, role));
  return user;
}

export async function loginAs(role: Role): Promise<User> {
  const user = await getUser(role);
  cookieJar.set(SESSION_COOKIE, createSessionToken(user.id));
  return user;
}
