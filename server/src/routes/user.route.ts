import {
  getAllUsers,
  getUserById,
  getUserByEmail,
  createUser,
  updateUserById,
  deleteUserById,
} from "@server/db/queries";
import type { NewUser, User, UpdateUser } from "@server/db/schemas";
import { UserInsertSchema, UserUpdateSchema } from "@server/db/schemas";
import { z } from "zod";
import { Hono } from "hono";
import { withErrorHandling } from "@server/lib/utils";
import { notFound, ok } from "@server/lib/http-utils";
import {
  validateBody,
  validateParam,
  validateQuery,
} from "@server/middleware/validator";
import { isAdmin, isOwnerOrAdmin } from "@server/middleware/auth";

const user = new Hono()
  // Get all users
  .get(
    "/",
    isAdmin,
    withErrorHandling(async (c) => {
      const users: User[] = await getAllUsers();
      return ok(c, users);
    })
  )

  // Get user by email
  .get(
    "/by-email",
    isAdmin,
    withErrorHandling(async (c) => {
      const email = validateQuery(c, "email", z.email());
      const user = await getUserByEmail(email);
      if (!user) return notFound(c, "User");
      return ok(c, user);
    })
  )

  // Get user by ID
  .get(
    "/:id",
    isOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const user = await getUserById(id);
      if (!user) return notFound(c, "User");
      return ok(c, user);
    })
  )

  // Create user
  .post(
    "/",
    isAdmin,
    withErrorHandling(async (c) => {
      const userData = (await validateBody(c, UserInsertSchema)) as NewUser;
      userData.password = await Bun.password.hash(userData.password);
      const newUser = await createUser(userData);
      return ok(c, newUser, 201);
    })
  )

  // Update user
  .put(
    "/:id",
    isOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const updateData = (await validateBody(
        c,
        UserUpdateSchema
      )) as UpdateUser;
      const jwtUser = c.get("jwtPayload");
      console.log(jwtUser);
      if (updateData.role && jwtUser.sub.role !== "ADMIN") {
        return c.json(
          { success: false, error: "Forbidden: Only admins can change roles" },
          403
        );
      }
      if (updateData.password) {
        const hashedPassword = await Bun.password.hash(updateData.password);
        updateData.password = hashedPassword;
      }
      const updatedUser = await updateUserById(id, updateData);
      if (!updatedUser) return notFound(c, "User");
      return ok(c, updatedUser);
    })
  )

  // Delete user
  .delete(
    "/:id",
    isOwnerOrAdmin,
    withErrorHandling(async (c) => {
      const id = validateParam(c, "id", z.uuid());
      const deletedUser = await deleteUserById(id);
      if (!deletedUser) return notFound(c, "User");
      return ok(c, deletedUser);
    })
  );

export default user;
