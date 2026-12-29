import type { FieldIssue } from "@/lib/errors";

type ApiFailure = { ok: false; message: string; issues: FieldIssue[] };
export type ApiResult<T> = { ok: true; data: T } | ApiFailure;

export async function sendJson<T>(
  method: "POST" | "PUT",
  url: string,
  body: unknown = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (response.ok) return { ok: true, data };
    return { ok: false, message: data.message, issues: data.issues };
  } catch {
    return { ok: false, message: "Could not reach the server. Please try again.", issues: [] };
  }
}
