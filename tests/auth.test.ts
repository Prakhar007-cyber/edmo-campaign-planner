import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as login } from "@/app/api/login/route";
import { getCurrentUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSessionToken, readSessionToken, SESSION_COOKIE } from "@/lib/session";
import { setupDatabase } from "./helpers/database";
import { cookieJar } from "./helpers/session";

function loginRequest(email: string, password: string) {
  return new Request("http://test/api/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

beforeAll(setupDatabase);
beforeEach(() => cookieJar.delete(SESSION_COOKIE));

describe("password", () => {
  it("accepts the right password and rejects a wrong one", () => {
    const stored = hashPassword("secret");
    expect(stored).not.toContain("secret");
    expect(verifyPassword("secret", stored)).toBe(true);
    expect(verifyPassword("wrong", stored)).toBe(false);
  });
});

describe("session token", () => {
  it("rejects a token whose user id was changed", () => {
    const token = createSessionToken("user-1");
    expect(readSessionToken(token)).toBe("user-1");
    expect(readSessionToken(token.replace("user-1", "user-2"))).toBeNull();
  });

  it("rejects an expired token", () => {
    vi.useFakeTimers();
    const token = createSessionToken("user-1");
    vi.advanceTimersByTime(9 * 60 * 60 * 1000);
    expect(readSessionToken(token)).toBeNull();
    vi.useRealTimers();
  });
});

describe("login", () => {
  it("sets a session for a valid login", async () => {
    const response = await login(loginRequest("marketing@example.edu", "marketing-demo"));
    expect(response.status).toBe(200);
    expect((await getCurrentUser())?.role).toBe("marketing");
  });

  it("returns 401 and no session for a wrong password", async () => {
    const response = await login(loginRequest("marketing@example.edu", "nope"));
    expect(response.status).toBe(401);
    expect(await getCurrentUser()).toBeNull();
  });
});
