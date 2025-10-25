import {
  getAllUsers,
  getUserById,
  getUserByEmail,
  createUser,
  updateUserById,
  deleteUserById,
} from "@server/db/queries";
import type { NewUser, User, UpdateUser } from "@server/db/schemas";
import {
  UserInsertSchema,
  UserSelectSchema,
  UserUpdateSchema,
} from "@server/db/schemas";
import { z } from "zod";
import { Hono } from "hono";
import { validateOrThrow, handleError } from "@server/lib/utils";

const user = new Hono()
  // Get all users
  .get("/", async (c) => {
    try {
      const users: User[] = await getAllUsers();
      return c.json(users);
    } catch (error) {
      return handleError(c, error);
    }
  })

  // Get user by email
  .get("/by-email", async (c) => {
    try {
      const email = c.req.query("email");
      if (!email) {
        return c.json({ error: "Missing email query parameter" }, 400);
      }

      const validatedEmail = validateOrThrow(z.email(), email);
      const user = await getUserByEmail(validatedEmail);

      if (!user) {
        return c.json({ error: "User not found" }, 404);
      }
      const validatedUser = validateOrThrow(UserSelectSchema, user);

      return c.json(validatedUser);
    } catch (error) {
      return handleError(c, error);
    }
  })

  // Get user by ID
  .get("/:id", async (c) => {
    try {
      const id = c.req.param("id");
      const validatedId = validateOrThrow(z.uuid(), id);
      const user = await getUserById(validatedId);
      if (!user) {
        return c.json({ error: "User not found" }, 404);
      }
      const validatedUser = validateOrThrow(UserSelectSchema, user);
      return c.json(validatedUser);
    } catch (error) {
      return handleError(c, error);
    }
  })

  // Create user
  .post("/", async (c) => {
    try {
      const body = await c.req.json();
      const userData = validateOrThrow(UserInsertSchema, body) as NewUser;
      const newUser = await createUser(userData);
      return c.json(newUser, 201);
    } catch (error) {
      return handleError(c, error);
    }
  })

  // Update user
  .put("/:id", async (c) => {
    try {
      const id = c.req.param("id");
      const validatedId = validateOrThrow(z.uuid(), id);
      const body = await c.req.json();
      const updateData = validateOrThrow(UserUpdateSchema, body) as UpdateUser;
      const updatedUser = await updateUserById(validatedId, updateData);
      if (!updatedUser) {
        return c.json({ error: "User not found" }, 404);
      }
      return c.json(updatedUser);
    } catch (error) {
      return handleError(c, error);
    }
  })

  // Delete user
  .delete("/:id", async (c) => {
    try {
      const id = c.req.param("id");
      const validatedId = validateOrThrow(z.uuid(), id);
      const deletedUser = await deleteUserById(validatedId);
      if (!deletedUser) {
        return c.json({ error: "User not found" }, 404);
      }
      return c.json({ message: "User deleted successfully", deletedUser });
    } catch (error) {
      return handleError(c, error);
    }
  });

export default user;
