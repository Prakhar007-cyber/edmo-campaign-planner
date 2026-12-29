import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { verifyPassword } from "@/lib/password";
import { readSessionToken, SESSION_COOKIE } from "@/lib/session";

export async function checkLogin(email: string, password: string): Promise<User> {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError(401, "Wrong email or password.");
  }
  return user;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = token && readSessionToken(token);
  if (!userId) return null;

  // The role is read from the database, so a role change applies immediately.
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  return user ?? null;
}

export async function requireMarketingApi(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new AppError(401, "Please log in.");
  if (user.role !== "marketing") {
    throw new AppError(403, "Only Marketing users can use the campaign planner.");
  }
  return user;
}

export async function requireMarketingPage(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "marketing") redirect("/no-access");
  return user;
}
