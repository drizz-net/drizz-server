import { AppError } from "../../errors.js";
import { readJson, updateJson } from "../../db/json-store.js";
import { newId, requireDate, requireEmail, requireString, requireTime } from "../../lib/validate.js";
import { availabilityService } from "../availability/availability.service.js";
import type { Booking, CreateBookingBody } from "./booking.types.js";

export const bookingService = {
  async list(): Promise<Booking[]> {
    return readJson<Booking[]>("bookings");
  },

  async create(body: CreateBookingBody): Promise<Booking> {
    const booking: Booking = {
      id: newId("bkg"),
      name: requireString(body.name, "name"),
      email: requireEmail(body.email),
      date: requireDate(body.date),
      time: requireTime(body.time),
      service: requireString(body.service, "service"),
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await availabilityService.assertSlotOpen(booking.date, booking.time);

    await updateJson<Booking[]>("bookings", (current) => {
      const taken = current.some(
        (item) =>
          item.status !== "cancelled" &&
          item.date === booking.date &&
          item.time === booking.time,
      );
      if (taken) {
        throw new AppError(409, "That date and time is already booked");
      }
      return [...current, booking];
    });
    return booking;
  },
};
