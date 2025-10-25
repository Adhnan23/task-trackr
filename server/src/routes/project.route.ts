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

const project = new Hono()

  // Get all projects
  // .get("/", async (c) => {
  //   try {
  //     const projects: Project[] = await getAllProjects();
  //     return c.json(projects);
  //   } catch (error) {
  //     return handleError(c, error);
  //   }
  // })

  .get(
    "/",
    withErrorHandling(async (c) => {
      const projects: Project[] = await getAllProjects();
      return ok(c, projects);
    })
  )

  // Get project by ID
  // .get("/:id", async (c) => {
  //   try {
  //     const id = c.req.param("id");
  //     const validatedId = validateOrThrow(z.uuid(), id);
  //     const project = await getProjectById(validatedId);
  //     if (!project) {
  //       return c.json({ error: "Project not found" }, 404);
  //     }
  //     const validatedProject = validateOrThrow(ProjectSelectSchema, project);
  //     return c.json(validatedProject);
  //   } catch (error) {
  //     return handleError(c, error);
  //   }
  // })

  .get(
    "/:id",
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const project = await getProjectById(id);
      if (!project) return notFound(c, "Project");
      return ok(c, project);
    })
  )

  // Get projects by owner ID
  // .get("/owner/:ownerId", async (c) => {
  //   try {
  //     const ownerId = c.req.param("ownerId");
  //     const validatedOwnerId = validateOrThrow(z.uuid(), ownerId);
  //     const projects = await getProjectsByOwnerId(validatedOwnerId);
  //     if (projects.length === 0) {
  //       return c.json({ error: "No projects found for this owner" }, 404);
  //     }
  //     const validatedProjects = projects.map((project) =>
  //       validateOrThrow(ProjectSelectSchema, project)
  //     );
  //     return c.json(validatedProjects);
  //   } catch (error) {
  //     return handleError(c, error);
  //   }
  // })

  .get(
    "/owner/:ownerId",
    withErrorHandling(async (c) => {
      const ownerId = validateParam(c, "ownerId", z.uuid());
      const projects = await getProjectsByOwnerId(ownerId);
      if (projects.length === 0) return notFound(c, "Project");
      return ok(c, projects);
    })
  )

  // Create project
  // .post("/", async (c) => {
  //   try {
  //     const body = await c.req.json();
  //     const projectData = validateOrThrow(
  //       ProjectInsertSchema,
  //       body
  //     ) as NewProject;
  //     const newProject = await createProject(projectData);
  //     return c.json(newProject, 201);
  //   } catch (error) {
  //     return handleError(c, error);
  //   }
  // })

  .post(
    "/",
    withErrorHandling(async (c) => {
      const projectData = (await validateBody(
        c,
        ProjectInsertSchema
      )) as NewProject;
      const newProject = await createProject(projectData);
      return ok(c, newProject, 201);
    })
  )

  // Update project
  // .put("/:id", async (c) => {
  //   try {
  //     const id = c.req.param("id");
  //     const validatedId = validateOrThrow(z.uuid(), id);
  //     const body = await c.req.json();
  //     const updatedData = validateOrThrow(
  //       ProjectUpdateSchema,
  //       body
  //     ) as UpdateProject;
  //     const updatedProject = await updateProjectById(validatedId, updatedData);
  //     if (!updatedProject) {
  //       return c.json({ error: "Project not found" }, 404);
  //     }
  //     return c.json(updatedProject);
  //   } catch (error) {
  //     return handleError(c, error);
  //   }
  // })
  .put(
    "/:id",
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

  // Delete project
  // .delete("/:id", async (c) => {
  //   try {
  //     const id = c.req.param("id");
  //     const validatedId = validateOrThrow(z.uuid(), id);
  //     const deletedProject = await deleteProjectById(validatedId);
  //     if (!deletedProject) {
  //       return c.json({ error: "Project not found" }, 404);
  //     }
  //     return c.json(deletedProject);
  //   } catch (error) {
  //     return handleError(c, error);
  //   }
  // });

  .delete(
    "/:id",
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const deletedProject = await deleteProjectById(id);
      if (!deletedProject) return notFound(c, "Project");
      return ok(c, deletedProject);
    })
  );

export default project;
