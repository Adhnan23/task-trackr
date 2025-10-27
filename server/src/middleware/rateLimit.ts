import { createMiddleware } from "hono/factory";
import type { Context } from "hono";

const requests = new Map<string, { count: number; lastReset: number }>();

export const rateLimit = (maxRequests = 100, windowMs = 60_000) =>
  createMiddleware(async (c: Context, next) => {
    const ip = c.req.header("x-forwarded-for") || "global";

    const now = Date.now();
    const record = requests.get(ip) || { count: 0, lastReset: now };

    if (now - record.lastReset > windowMs) {
      record.count = 0;
      record.lastReset = now;
    }

    record.count += 1;
    requests.set(ip, record);

    if (record.count > maxRequests) {
      return c.json(
        { success: false, error: "Too many requests. Please try again later." },
        429
      );
    }

    await next();
  });
