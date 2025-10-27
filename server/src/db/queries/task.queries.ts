import { db } from "../";
import { taskSchema, userSchema, projectSchema } from "../schemas";
import type { NewTask, UpdateTask } from "../schemas";
import { eq } from "drizzle-orm";

export const getAllTasks = async () => {
  return await db.select().from(taskSchema);
};

export const getTaskById = async (id: string) => {
  const task = await db.select().from(taskSchema).where(eq(taskSchema.id, id));
  return task[0] ?? null;
};

export const getTasksByAssignedTo = async (assignedTo: string) => {
  return await db
    .select()
    .from(taskSchema)
    .where(eq(taskSchema.assignedTo, assignedTo));
};

export const getTasksByProjectId = async (projectId: string) => {
  return await db
    .select()
    .from(taskSchema)
    .where(eq(taskSchema.projectId, projectId));
};

export const getTasksByUserEmail = async (email: string) => {
  return await db
    .select({
      taskId: taskSchema.id,
      title: taskSchema.title,
      completed: taskSchema.completed,
      due_date: taskSchema.due_date,
      assignedTo: taskSchema.assignedTo,
      projectId: taskSchema.projectId,
      createdAt: taskSchema.createdAt,
      updatedAt: taskSchema.updatedAt,
    })
    .from(taskSchema)
    .leftJoin(userSchema, eq(taskSchema.assignedTo, userSchema.id))
    .where(eq(userSchema.email, email));
};

export const getTasksByProjectOwnerId = async (ownerId: string) => {
  return await db
    .select({
      taskId: taskSchema.id,
      title: taskSchema.title,
      completed: taskSchema.completed,
      due_date: taskSchema.due_date,
      assignedTo: taskSchema.assignedTo,
      projectId: taskSchema.projectId,
      createdAt: taskSchema.createdAt,
      updatedAt: taskSchema.updatedAt,
    })
    .from(taskSchema)
    .leftJoin(projectSchema, eq(taskSchema.projectId, projectSchema.id))
    .where(eq(projectSchema.ownerId, ownerId));
};

export const createTask = async (taskData: NewTask) => {
  const [newTask] = await db.insert(taskSchema).values(taskData).returning();
  if (!newTask) {
    throw new Error("Failed to create task");
  }
  return newTask;
};

export const updateTaskById = async (id: string, updates: UpdateTask) => {
  const [updatedTask] = await db
    .update(taskSchema)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(taskSchema.id, id))
    .returning();
  return updatedTask ?? null;
};

export const deleteTaskById = async (id: string) => {
  const [deletedTask] = await db
    .delete(taskSchema)
    .where(eq(taskSchema.id, id))
    .returning();
  return deletedTask ?? null;
};
