import { db } from "../";
import { projectSchema } from "../schemas";
import type { NewProject, UpdateProject } from "../schemas";
import { eq } from "drizzle-orm";

export const getAllProjects = async () => {
  return await db.select().from(projectSchema);
};

export const getProjectById = async (id: string) => {
  const project = await db
    .select()
    .from(projectSchema)
    .where(eq(projectSchema.id, id));

  return project[0] ?? null;
};

export const getProjectsByOwnerId = async (ownerId: string) => {
  const projects = await db
    .select()
    .from(projectSchema)
    .where(eq(projectSchema.ownerId, ownerId));

  return projects;
};

export const createProject = async (projectData: NewProject) => {
  const [newProject] = await db
    .insert(projectSchema)
    .values(projectData)
    .returning();

  if (!newProject) {
    throw new Error("Failed to create project");
  }
  return newProject;
};

export const updateProjectById = async (id: string, updates: UpdateProject) => {
  const [updatedProject] = await db
    .update(projectSchema)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(projectSchema.id, id))
    .returning();
  return updatedProject ?? null;
};

export const deleteProjectById = async (id: string) => {
  const [deletedProject] = await db
    .delete(projectSchema)
    .where(eq(projectSchema.id, id))
    .returning();
  return deletedProject ?? null;
};
