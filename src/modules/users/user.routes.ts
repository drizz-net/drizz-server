import { Router } from "express";
import { userService } from "./user.service.js";
import type { CreateUserBody } from "./user.types.js";

export const userRouter = Router();

userRouter.get("/", async (_req, res, next) => {
  try {
    res.json(await userService.list());
  } catch (error) {
    next(error);
  }
});

userRouter.post("/", async (req, res, next) => {
  try {
    const user = await userService.create(req.body as CreateUserBody);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});
