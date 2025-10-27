import { db } from "../";
import { userSchema } from "../schemas";
import type { NewUser, UpdateUser } from "../schemas";
import { eq } from "drizzle-orm";

export const getAllUsers = async () => {
  return await db.select().from(userSchema);
};

export const getUserByEmail = async (email: string) => {
  const user = await db
    .select()
    .from(userSchema)
    .where(eq(userSchema.email, email));

  return user[0] ?? null;
};

export const getUserById = async (id: string) => {
  const user = await db.select().from(userSchema).where(eq(userSchema.id, id));

  return user[0] ?? null;
};

export const createUser = async (userData: NewUser) => {
  const [newUser] = await db.insert(userSchema).values(userData).returning();
  if (!newUser) {
    throw new Error("Failed to create user");
  }
  return newUser;
};

export const updateUserById = async (id: string, updates: UpdateUser) => {
  const [updatedUser] = await db
    .update(userSchema)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(userSchema.id, id))
    .returning();
  return updatedUser ?? null;
};

export const deleteUserById = async (id: string) => {
  const [deletedUser] = await db
    .delete(userSchema)
    .where(eq(userSchema.id, id))
    .returning();
  return deletedUser ?? null;
};
