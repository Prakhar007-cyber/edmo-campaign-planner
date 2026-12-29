import { db } from "@/db";
import { users } from "@/db/schema";
import { DEMO_USERS } from "@/lib/demo-users";
import { hashPassword } from "@/lib/password";

export async function seedUsers() {
  for (const { name, email, password, role } of DEMO_USERS) {
    await db
      .insert(users)
      .values({ name, email, role, passwordHash: hashPassword(password) })
      .onConflictDoNothing({ target: users.email });
  }
}
