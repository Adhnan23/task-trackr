import { pgTable, uuid, varchar, timestamp, pgEnum } from "drizzle-orm/pg-core";
import {
  createSelectSchema,
  createInsertSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";

const Role = pgEnum("role", ["ADMIN", "EMPLOYEE"]);

export const userSchema = pgTable("user", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: Role("role").default("EMPLOYEE").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
export const UserSelectSchema = createSelectSchema(userSchema, {
  id: z.uuid("Invalid UUID format"),
  name: z.string().min(3, "Name must be at least 3 characters long"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at lease 6 characters long"),
  role: z.enum(["ADMIN", "EMPLOYEE"], "Invalid role"),
  createdAt: z.coerce.date("Invalid date format"),
  updatedAt: z.coerce.date("Invalid date format"),
});
export const UserInsertSchema = createInsertSchema(userSchema, {
  id: z.uuid("Invalid UUID format").optional(),
  name: z.string().min(3, "Name must be at least 3 characters long"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at lease 6 characters long"),
  role: z.enum(["ADMIN", "EMPLOYEE"], "Invalid role").optional(),
  createdAt: z.coerce.date("Invalid date format").optional(),
  updatedAt: z.coerce.date("Invalid date format").optional(),
});
export const UserUpdateSchema = createUpdateSchema(userSchema, {
  id: z.uuid("Invalid UUID format").optional(),
  name: z.string().min(3, "Name must be at least 3 characters long").optional(),
  email: z.email("Invalid email address").optional(),
  password: z
    .string()
    .min(6, "Password must be at lease 6 characters long")
    .optional(),
  role: z.enum(["ADMIN", "EMPLOYEE"], "Invalid role").optional(),
  createdAt: z.coerce.date("Invalid date format").optional(),
  updatedAt: z.coerce.date("Invalid date format").optional(),
});

export type User = z.infer<typeof UserSelectSchema>;
export type NewUser = z.infer<typeof UserInsertSchema>;
export type UpdateUser = z.infer<typeof UserUpdateSchema>;
