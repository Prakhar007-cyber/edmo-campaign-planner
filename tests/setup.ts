import { vi } from "vitest";

// Services run against an in-memory Postgres instead of Neon.
vi.mock("@/db", async () => ({ db: (await import("./helpers/test-db")).testDb }));

vi.mock("next/headers", async () => ({
  cookies: async () => (await import("./helpers/session")).cookieJar,
}));
