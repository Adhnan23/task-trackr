import user from "./user.route";
import project from "./project.route";
import task from "./task.route";
import auth from "./auth.route";
import { Hono } from "hono";
import { jwt } from "hono/jwt";
import { rateLimit } from "@server/middleware/rateLimit";

export const router = new Hono()
  .use("/*", rateLimit(100, 60000))
  .route("/auth", auth)
  .use("/*", jwt({ secret: process.env.JWT_SECRET!, cookie: "authToken" }))
  .route("/users", user)
  .route("/projects", project)
  .route("/tasks", task);
