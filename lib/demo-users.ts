import type { Role } from "@/db/schema";

type DemoUser = { name: string; email: string; password: string; role: Role };

// Public on purpose: these fictional logins are shown on the login page.
export const DEMO_USERS: DemoUser[] = [
  {
    name: "Maya Marketing",
    email: "marketing@example.edu",
    password: "marketing-demo",
    role: "marketing",
  },
  {
    name: "Alex Advisor",
    email: "advisor@example.edu",
    password: "advisor-demo",
    role: "advisor",
  },
];
