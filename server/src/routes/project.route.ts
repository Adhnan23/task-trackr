import type { NewProject, Project, UpdateProject } from "@server/db/schemas";
import { ProjectInsertSchema, ProjectUpdateSchema } from "@server/db/schemas";
import { z } from "zod";
import { Hono } from "hono";
import { withErrorHandling } from "@server/lib/utils";
import {
  getAllProjects,
  getProjectById,
  getProjectsByOwnerId,
  createProject,
  updateProjectById,
  deleteProjectById,
} from "@server/db/queries";
import { notFound, ok } from "@server/lib/http-utils";
import { validateBody, validateParam } from "@server/middleware/validator";
import {
  isAdmin,
  isAssignedToProjectOrAdmin,
  isProjectOwnerOrAdmin,
} from "@server/middleware/auth";

const project = new Hono()

  .get(
    "/",
    isAdmin,
    withErrorHandling(async (c) => {
      const projects: Project[] = await getAllProjects();
      return ok(c, projects);
    })
  )

  .get(
    "/:id",
    isAssignedToProjectOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const project = await getProjectById(id);
      if (!project) return notFound(c, "Project");
      return ok(c, project);
    })
  )

  .get(
    "/owner/:ownerId",
    isProjectOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const ownerId = validateParam(c, "ownerId", z.uuid());
      const projects = await getProjectsByOwnerId(ownerId);
      if (projects.length === 0) return notFound(c, "Project");
      return ok(c, projects);
    })
  )

  .post(
    "/",
    isAdmin,
    withErrorHandling(async (c) => {
      const projectData = (await validateBody(
        c,
        ProjectInsertSchema
      )) as NewProject;
      const newProject = await createProject(projectData);
      return ok(c, newProject, 201);
    })
  )

  .put(
    "/:id",
    isProjectOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const updatedData = (await validateBody(
        c,
        ProjectUpdateSchema
      )) as UpdateProject;
      const updatedProject = await updateProjectById(id, updatedData);
      if (!updatedProject) return notFound(c, "Project");
      return ok(c, updatedProject);
    })
  )

  .delete(
    "/:id",
    isProjectOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const deletedProject = await deleteProjectById(id);
      if (!deletedProject) return notFound(c, "Project");
      return ok(c, deletedProject);
    })
  );

export default project;
