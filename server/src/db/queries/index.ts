import {
  getAllUsers,
  getUserByEmail,
  getUserById,
  createUser,
  updateUserById,
  deleteUserById,
} from "./user.queries";

import {
  getAllProjects,
  getProjectById,
  getProjectsByOwnerId,
  createProject,
  updateProjectById,
  deleteProjectById,
} from "./project.queries";

import {
  getAllTasks,
  getTaskById,
  getTasksByAssignedTo,
  getTasksByUserEmail,
  getTasksByProjectId,
  getTasksByProjectOwnerId,
  createTask,
  updateTaskById,
  deleteTaskById,
} from "./task.queries";

export {
  getAllUsers,
  getUserByEmail,
  getUserById,
  createUser,
  updateUserById,
  deleteUserById,
  getAllProjects,
  getProjectById,
  getProjectsByOwnerId,
  createProject,
  updateProjectById,
  deleteProjectById,
  getAllTasks,
  getTaskById,
  getTasksByAssignedTo,
  getTasksByUserEmail,
  getTasksByProjectId,
  getTasksByProjectOwnerId,
  createTask,
  updateTaskById,
  deleteTaskById,
};
