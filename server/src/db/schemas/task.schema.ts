import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import {
  createSelectSchema,
  createInsertSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { userSchema, projectSchema } from "./";

export const taskSchema = pgTable("task", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  completed: boolean("completed").default(false).notNull(),
  due_date: timestamp("due_date").notNull(),
  assignedTo: uuid("assigned_to").references(() => userSchema.id, {
    onDelete: "set null",
  }),
  projectId: uuid("project_id")
    .references(() => projectSchema.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const TaskSelectSchema = createSelectSchema(taskSchema, {
  id: z.uuid("Invalid UUID format"),
  title: z.string().min(3, "Title must be at least 3 characters long"),
  completed: z.boolean("Invalid boolean format"),
  due_date: z.coerce.date("Invalid date format"),
  assignedTo: z.uuid("Invalid UUID format").nullable(),
  projectId: z.uuid("Invalid UUID format").nonempty("Project ID is required"),
  createdAt: z.coerce.date("Invalid date format"),
  updatedAt: z.coerce.date("Invalid date format"),
});

export const TaskInsertSchema = createInsertSchema(taskSchema, {
  id: z.uuid("Invalid UUID format").optional(),
  title: z.string().min(3, "Title must be at least 3 characters long"),
  completed: z.boolean("Invalid boolean format").optional(),
  due_date: z.coerce
    .date("Invalid date format")
    .refine((date) => date.getTime() > Date.now(), {
      message: "Due date cannot be in the past",
    }),
  assignedTo: z.uuid("Invalid UUID format").optional().nullable(),
  projectId: z.uuid("Invalid UUID format").nonempty("Project ID is required"),
  createdAt: z.coerce.date("Invalid date format").optional(),
  updatedAt: z.coerce.date("Invalid date format").optional(),
});

export const TaskUpdateSchema = createUpdateSchema(taskSchema, {
  id: z.uuid("Invalid UUID format").optional(),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters long")
    .optional(),
  completed: z.boolean("Invalid boolean format").optional(),
  due_date: z.coerce
    .date("Invalid date format")
    .refine((date) => date.getTime() > Date.now(), {
      message: "Due date cannot be in the past",
    })
    .optional(),
  assignedTo: z.uuid("Invalid UUID format").optional().nullable(),
  projectId: z.uuid("Invalid UUID format").optional(),
  createdAt: z.coerce.date("Invalid date format").optional(),
  updatedAt: z.coerce.date("Invalid date format").optional(),
});

export type Task = z.infer<typeof TaskSelectSchema>;
export type NewTask = z.infer<typeof TaskInsertSchema>;
export type UpdateTask = z.infer<typeof TaskUpdateSchema>;
