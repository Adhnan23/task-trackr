import type { NewTask, Task, UpdateTask } from "@server/db/schemas";
import { TaskInsertSchema, TaskUpdateSchema } from "@server/db/schemas";
import { z } from "zod";
import { Hono } from "hono";
import { withErrorHandling } from "@server/lib/utils";
import {
  getAllTasks,
  getTaskById,
  getTasksByAssignedTo,
  getTasksByProjectId,
  getTasksByUserEmail,
  getTasksByProjectOwnerId,
  createTask,
  updateTaskById,
  deleteTaskById,
} from "@server/db/queries";
import { notFound, ok } from "@server/lib/http-utils";
import {
  validateBody,
  validateParam,
  validateQuery,
} from "@server/middleware/validator";
import {
  isAdmin,
  isAssignedToProjectOrAdmin,
  isAssignedToTaskOrAdmin,
  isOwnerOrAdmin,
  isProjectOwnerOrAdmin,
} from "@server/middleware/auth";

const task = new Hono()

  // Get all tasks
  .get(
    "/",
    isAdmin,
    withErrorHandling(async (c) => {
      const tasks: Task[] = await getAllTasks();
      return ok(c, tasks);
    })
  )

  // Get tasks by assigned user's email
  .get(
    "/assigned-by-email",
    isAdmin,
    withErrorHandling(async (c) => {
      const email = validateQuery(c, "email", z.email());
      const tasks = await getTasksByUserEmail(email);
      if (tasks.length === 0) return notFound(c, "Tasks for email");
      return ok(c, tasks);
    })
  )

  // Get task by ID
  .get(
    "/:id",
    isAssignedToTaskOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const task = await getTaskById(id);
      if (!task) return notFound(c, "Task");
      return ok(c, task);
    })
  )

  // Get tasks by assigned user ID
  .get(
    "/assigned/:userId",
    isOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const userId = validateParam(c, "userId", z.uuid());
      const tasks = await getTasksByAssignedTo(userId);
      if (tasks.length === 0) return notFound(c, "Tasks for user");
      return ok(c, tasks);
    })
  )

  // Get tasks by project ID
  .get(
    "/project/:projectId",
    isAssignedToProjectOrAdmin,
    withErrorHandling(async (c) => {
      const projectId = validateParam(c, "projectId", z.uuid());
      const tasks = await getTasksByProjectId(projectId);
      if (tasks.length === 0) return notFound(c, "Tasks for project");
      return ok(c, tasks);
    })
  )

  // Get tasks by project owner's ID
  .get(
    "/project-owner/:ownerId",
    isAssignedToProjectOrAdmin,
    withErrorHandling(async (c) => {
      const ownerId = validateParam(c, "ownerId", z.uuid());
      const tasks = await getTasksByProjectOwnerId(ownerId);
      if (tasks.length === 0) return notFound(c, "Tasks for project owner");
      return ok(c, tasks);
    })
  )

  // Create task
  .post(
    "/",
    isProjectOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const taskData = (await validateBody(c, TaskInsertSchema)) as NewTask;
      const newTask = await createTask(taskData);
      return ok(c, newTask, 201);
    })
  )

  // Update task
  .put(
    "/:id",
    isAssignedToTaskOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const updateData = (await validateBody(
        c,
        TaskUpdateSchema
      )) as UpdateTask;
      const updatedTask = await updateTaskById(id, updateData);
      if (!updatedTask) return notFound(c, "Task");
      return ok(c, updatedTask);
    })
  )

  // Delete task
  .delete(
    "/:id",
    isProjectOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const deletedTask = await deleteTaskById(id);
      if (!deletedTask) return notFound(c, "Task");
      return ok(c, deletedTask);
    })
  );

export default task;
