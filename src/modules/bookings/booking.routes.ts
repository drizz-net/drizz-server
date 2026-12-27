import { Router } from "express";
import { bookingService } from "./booking.service.js";
import type { CreateBookingBody } from "./booking.types.js";

export const bookingRouter = Router();

bookingRouter.get("/", async (_req, res, next) => {
  try {
    res.json(await bookingService.list());
  } catch (error) {
    next(error);
  }
});

bookingRouter.post("/", async (req, res, next) => {
  try {
    const booking = await bookingService.create(req.body as CreateBookingBody);
    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
});
