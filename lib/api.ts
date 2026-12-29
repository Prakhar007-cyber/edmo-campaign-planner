import { z } from "zod";
import type { User } from "@/db/schema";
import { requireMarketingApi } from "@/lib/auth";
import { AppError } from "@/lib/errors";

type HandlerInput<Params> = { user: User; request: Request; params: Params };

// Next.js passes undefined params to routes without an id in the URL.
const idParamsSchema = z.record(z.string(), z.uuid()).optional();

export function errorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return Response.json(
      { message: error.message, issues: error.issues },
      { status: error.status },
    );
  }
  console.error(error);
  return Response.json(
    { message: "Something went wrong. Please try again.", issues: [] },
    { status: 500 },
  );
}

export async function parseBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const body = await request.json().catch(() => null);
  const result = schema.safeParse(body);
  if (result.success) return result.data;

  const issues = result.error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
  throw new AppError(400, "Please fix the highlighted fields.", issues);
}

// Every planner API route goes through this, so none can miss the role check.
export function plannerRoute<Params>(
  handler: (input: HandlerInput<Params>) => Promise<unknown>,
) {
  return async (request: Request, context: { params: Promise<Params> }) => {
    try {
      const user = await requireMarketingApi();
      const params = await context.params;
      if (!idParamsSchema.safeParse(params).success) {
        throw new AppError(404, "Not found.");
      }
      return Response.json(await handler({ user, request, params }));
    } catch (error) {
      return errorResponse(error);
    }
  };
}
