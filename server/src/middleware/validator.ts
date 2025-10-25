// @server/middleware/validation.ts
import type { ZodSchema } from "zod";
import { validateOrThrow } from "@server/lib/utils";

// Validate route parameter
export const validateParam = <T>(
  c: any,
  name: string,
  schema: ZodSchema<T>
): T => {
  const value = c.req.param(name);
  return validateOrThrow(schema, value);
};

// Validate query parameter
export const validateQuery = <T>(
  c: any,
  name: string,
  schema: ZodSchema<T>
): T => {
  const value = c.req.query(name);
  return validateOrThrow(schema, value);
};

// Validate request body
export const validateBody = async <T>(
  c: any,
  schema: ZodSchema<T>
): Promise<T> => {
  const body = await c.req.json();
  return validateOrThrow(schema, body);
};
