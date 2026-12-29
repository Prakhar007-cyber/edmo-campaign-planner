import { cookies } from "next/headers";
import { z } from "zod";
import { errorResponse, parseBody } from "@/lib/api";
import { checkLogin } from "@/lib/auth";
import { createSessionToken, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/session";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Enter your email."),
  password: z.string().min(1, "Enter your password."),
});

export async function POST(request: Request) {
  try {
    const { email, password } = await parseBody(request, loginSchema);
    const user = await checkLogin(email, password);

    (await cookies()).set(SESSION_COOKIE, createSessionToken(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_SECONDS,
      path: "/",
    });
    return Response.json({ role: user.role });
  } catch (error) {
    return errorResponse(error);
  }
}
