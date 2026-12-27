import { AppError } from "../../errors.js";
import { readJson, updateJson } from "../../db/json-store.js";
import { newId, requireEmail } from "../../lib/validate.js";
import type { CreateUserBody, User } from "./user.types.js";

export const userService = {
  async list(): Promise<User[]> {
    return readJson<User[]>("users");
  },

  async create(body: CreateUserBody): Promise<User> {
    const email = requireEmail(body.email);
    const user: User = {
      id: newId("usr"),
      email,
      createdAt: new Date().toISOString(),
    };

    await updateJson<User[]>("users", (current) => {
      const exists = current.some((item) => item.email === email);
      if (exists) {
        throw new AppError(409, "This email is already registered");
      }
      return [...current, user];
    });
    return user;
  },
};
