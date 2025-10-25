import user from "./user.route";
import project from "./project.route";
import { Hono } from "hono";

export const router = new Hono()
  .route("/users", user)
  .route("/projects", project);
