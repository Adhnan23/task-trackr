import { ZodType } from "zod";
import { validateOrThrow } from "@server/lib/utils";

// Middleware for validating request body
export const validateBody = (schema: ZodType<any>) => {
  return async (c: any, next: () => Promise<void>) => {
    const body = await c.req.json();
    const validated = validateOrThrow(schema, body);
    c.req.validatedBody = validated;
    await next();
  };
};

// Middleware for validating path params
export const validateParam = (paramName: string, schema: ZodType<any>) => {
  return async (c: any, next: () => Promise<void>) => {
    const param = c.req.param(paramName);
    const validated = validateOrThrow(schema, param);
    c.req.validatedParam = validated;
    await next();
  };
};

// Middleware for validating query params
export const validateQuery = (queryName: string, schema: ZodType<any>) => {
  return async (c: any, next: () => Promise<void>) => {
    const queryValue = c.req.query(queryName);
    const validated = validateOrThrow(schema, queryValue);
    c.req.validatedQuery = validated;
    await next();
  };
};
