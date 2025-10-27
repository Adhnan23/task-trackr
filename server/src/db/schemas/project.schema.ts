import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { userSchema } from "./";
import {
  createSelectSchema,
  createInsertSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";

export const projectSchema = pgTable("project", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => userSchema.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const ProjectSelectSchema = createSelectSchema(projectSchema, {
  id: z.uuid("Invalid UUID format"),
  name: z.string().min(3, "Name must be at least 3 characters long"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters long")
    .nullable(),
  ownerId: z.uuid("Invalid UUID format").nonempty("Owner ID is required"),
  createdAt: z.coerce.date("Invalid date format"),
  updatedAt: z.coerce.date("Invalid date format"),
});

export const ProjectInsertSchema = createInsertSchema(projectSchema, {
  id: z.uuid("Invalid UUID format").optional(),
  name: z.string().min(3, "Name must be at least 3 characters long"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters long")
    .optional(),
  ownerId: z.uuid("Invalid UUID format").nonempty("Owner ID is required"),
  createdAt: z.coerce.date("Invalid date format").optional(),
  updatedAt: z.coerce.date("Invalid date format").optional(),
});

export const ProjectUpdateSchema = createUpdateSchema(projectSchema, {
  id: z.uuid("Invalid UUID format").optional(),
  name: z.string().min(3, "Name must be at least 3 characters long").optional(),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters long")
    .optional(),
  ownerId: z.uuid("Invalid UUID format").optional(),
  createdAt: z.coerce.date("Invalid date format").optional(),
  updatedAt: z.coerce.date("Invalid date format").optional(),
});

export type Project = z.infer<typeof ProjectSelectSchema>;
export type NewProject = z.infer<typeof ProjectInsertSchema>;
export type UpdateProject = z.infer<typeof ProjectUpdateSchema>;
