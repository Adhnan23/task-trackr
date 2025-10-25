import {
  userSchema,
  UserSelectSchema,
  UserInsertSchema,
  UserUpdateSchema,
} from "./user.schema";

import {
  projectSchema,
  ProjectSelectSchema,
  ProjectInsertSchema,
  ProjectUpdateSchema,
} from "./project.schema";

import {
  taskSchema,
  TaskSelectSchema,
  TaskInsertSchema,
  TaskUpdateSchema,
} from "./task.schema";

import type { User, NewUser, UpdateUser } from "./user.schema";

import type { Project, NewProject, UpdateProject } from "./project.schema";

import type { Task, NewTask, UpdateTask } from "./task.schema";

export {
  userSchema,
  UserSelectSchema,
  UserUpdateSchema,
  UserInsertSchema,
  projectSchema,
  ProjectSelectSchema,
  ProjectInsertSchema,
  ProjectUpdateSchema,
  taskSchema,
  TaskSelectSchema,
  TaskInsertSchema,
  TaskUpdateSchema,
};

export type {
  User,
  NewUser,
  UpdateUser,
  Project,
  NewProject,
  UpdateProject,
  Task,
  NewTask,
  UpdateTask,
};
