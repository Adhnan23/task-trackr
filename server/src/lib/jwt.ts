import { sign, verify } from "hono/jwt";
import { z, ZodError } from "zod";
import { validateOrThrow } from "./utils";

export const userSchemaJWT = z.object({
  id: z.uuid("Invalid UUID format"),
  role: z.enum(["ADMIN", "EMPLOYEE"], "Invalid role"),
});

export type UserJWT = z.infer<typeof userSchemaJWT>;

export const generateToken = async (userData: UserJWT) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET environment variable");

  const validatedUserData = validateOrThrow(userSchemaJWT, userData);
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: validatedUserData,
    iat: now,
    exp: now + 1 * 60 * 60 * 24,
  };

  const token = await sign(payload, secret);
  return token;
};

export const verifyToken = async (token: string): Promise<UserJWT | null> => {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("Missing JWT_SECRET");

    const decoded = await verify(token, secret);
    const validatedUser = validateOrThrow(userSchemaJWT, decoded.sub);
    return validatedUser;
  } catch {
    return null;
  }
};
