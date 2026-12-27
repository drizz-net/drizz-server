import { Router } from "express";
import { availabilityService } from "./availability.service";
import type { SetAvailabilityBody } from "./availability.types";

export const availabilityRouter = Router();

availabilityRouter.get("/", async (_req, res, next) => {
  try {
    res.json(await availabilityService.get());
  } catch (error) {
    next(error);
  }
});

availabilityRouter.get("/open", async (_req, res, next) => {
  try {
    res.json(await availabilityService.openSlots());
  } catch (error) {
    next(error);
  }
});

availabilityRouter.post("/", async (req, res, next) => {
  try {
    const availability = await availabilityService.set(
      req.body as SetAvailabilityBody,
    );
    res.status(201).json(availability);
  } catch (error) {
    next(error);
  }
});
