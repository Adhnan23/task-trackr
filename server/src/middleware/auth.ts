import { createMiddleware } from "hono/factory";
import type { Context } from "hono";
import { db } from "@server/db";
import { projectSchema, taskSchema } from "@server/db/schemas";
import { eq, and } from "drizzle-orm";
import { handleError } from "@server/lib/utils";

export const isAdmin = createMiddleware(async (c: Context, next) => {
  const user = c.get("jwtPayload");
  if (!user) return c.json({ success: false, error: "Unauthorized" }, 401);
  if (user.sub.role !== "ADMIN")
    return c.json({ success: false, error: "Forbidden: Admins only" }, 403);
  await next();
});

export const isOwnerOrAdmin = createMiddleware(async (c, next) => {
  const user = c.get("jwtPayload");
  const paramId = c.req.param("id");

  if (!user) return c.json({ success: false, error: "Unauthorized" }, 401);

  if (user.sub.role === "ADMIN") {
    await next();
    return;
  }

  if (user.sub.id !== paramId) {
    console.log("JWT payload:", user);
    return c.json(
      { success: false, error: "Forbidden: You don’t have permission" },
      403
    );
  }

  await next();
});

export const isAssignedToProjectOrAdmin = createMiddleware(
  async (c: Context, next) => {
    const user = c.get("jwtPayload");
    const projectId = c.req.param("id");

    try {
      if (!user) return c.json({ success: false, error: "Unauthorized" }, 401);

      if (user.sub.role === "ADMIN") return await next();

      const userId = user.sub.id;

      const [task] = await db
        .select({ id: taskSchema.id })
        .from(taskSchema)
        .where(
          and(
            eq(taskSchema.projectId, projectId),
            eq(taskSchema.assignedTo, userId)
          )
        );

      if (!task) {
        return c.json(
          { success: false, error: "Forbidden: Not assigned to this project" },
          403
        );
      }
    } catch (error) {
      return handleError(c, error);
    }

    await next();
  }
);

export const isAssignedToTaskOrAdmin = createMiddleware(
  async (c: Context, next) => {
    const user = c.get("jwtPayload");
    const taskId = c.req.param("id");

    try {
      if (!user) return c.json({ success: false, error: "Unauthorized" }, 401);

      if (user.sub.role === "ADMIN") return await next();

      const userId = user.sub.id;

      const [task] = await db
        .select({ assignedTo: taskSchema.assignedTo })
        .from(taskSchema)
        .where(eq(taskSchema.id, taskId));

      if (!task) {
        return c.json({ success: false, error: "Task not found" }, 404);
      }

      if (task.assignedTo !== userId) {
        return c.json(
          {
            success: false,
            error: "Forbidden: You’re not assigned to this task",
          },
          403
        );
      }
    } catch (error) {
      return handleError(c, error);
    }

    await next();
  }
);

export const isProjectOwnerOrAdmin = createMiddleware(async (c, next) => {
  try {
    const user = c.get("jwtPayload");
    const projectId = c.req.param("id")!;

    if (!user) return c.json({ success: false, error: "Unauthorized" }, 401);

    if (user.sub.role === "ADMIN") return await next();

    const [project] = await db
      .select({ ownerId: projectSchema.ownerId })
      .from(projectSchema)
      .where(eq(projectSchema.id, projectId));

    if (!project || project.ownerId !== user.sub.id)
      return c.json(
        { success: false, error: "Forbidden: Not project owner" },
        403
      );

    await next();
  } catch (error) {
    handleError(c, error);
  }
});
