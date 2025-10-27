import { getUserByEmail } from "@server/db/queries";
import type { User } from "@server/db/schemas";
import { notFound, ok } from "@server/lib/http-utils";
import { generateToken } from "@server/lib/jwt";
import { withErrorHandling } from "@server/lib/utils";
import { validateBody } from "@server/middleware/validator";
import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import type { CookieOptions } from "hono/utils/cookie";
import { z } from "zod";

const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "Lax",
  maxAge: 86400,
} as CookieOptions;

type Login = z.infer<typeof loginSchema>;

const auth = new Hono()
  .post(
    "/login",
    withErrorHandling(async (c) => {
      const userData = await validateBody(c, loginSchema);
      const user = (await getUserByEmail(userData.email)) as User;
      if (!user) return notFound(c, "User");
      const isPasswordMatch = await Bun.password.verify(
        userData.password,
        user.password
      );
      if (!isPasswordMatch)
        return c.json({ error: "Invalid Credentials" }, 401);

      const token = await generateToken({ id: user.id, role: user.role });
      setCookie(c, "authToken", token, cookieOpts);
      return c.json({ message: "Login successful" });
    })
  )
  .post(
    "/logout",
    withErrorHandling(async (c) => {
      deleteCookie(c, "authToken");
      return c.json({ message: "Logged out successfully" });
    })
  );

export default auth;
