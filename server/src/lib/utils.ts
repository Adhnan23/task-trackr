import type { Context } from "hono";
import { z, ZodError } from "zod";

export const validateOrThrow = <T>(schema: z.ZodType<T>, data: unknown): T => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw result.error;
  }
  return result.data;
};

export const handleError = (c: Context, error: unknown) => {
  //console.error(error instanceof Error ? error.stack : error);

  if (error instanceof ZodError) {
    const formattedErrors = error.issues.map((i) => ({
      field: i.path.join(".") || "root",
      message: i.message,
    }));
    return c.json({ success: false, error: formattedErrors }, 400);
  }

  // For all other errors
  const message = error instanceof Error ? error.message : String(error);
  const formattedErrors = [{ field: "general", message }];
  return c.json({ success: false, error: formattedErrors }, 500);
};

export const withErrorHandling =
  (handler: (c: any) => Promise<Response>) => async (c: any) => {
    try {
      return await handler(c);
    } catch (error) {
      return handleError(c, error);
    }
  };
