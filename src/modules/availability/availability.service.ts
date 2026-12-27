import { AppError } from "../../errors.js";
import { readJson, writeJson } from "../../db/json-store.js";
import { requireDate, requireTime } from "../../lib/validate.js";
import type { Booking } from "../bookings/booking.types.js";
import type {
  Availability,
  OpenSlot,
  SetAvailabilityBody,
} from "./availability.types.js";

function normalizeAvailability(body: SetAvailabilityBody): Availability {
  const weekOf = requireDate(body.weekOf, "weekOf");
  if (!Array.isArray(body.dates) || body.dates.length === 0) {
    throw new AppError(400, "dates must be a non-empty list");
  }

  const seen = new Set<string>();
  const dates = body.dates.map((slot, index) => {
    const date = requireDate(slot?.date, `dates[${index}].date`);
    if (seen.has(date)) {
      throw new AppError(400, `duplicate date ${date}`);
    }
    seen.add(date);

    if (!Array.isArray(slot.times) || slot.times.length === 0) {
      throw new AppError(400, `dates[${index}].times must be a non-empty list`);
    }

    const times = [...new Set(slot.times.map((time) => requireTime(time)))].sort();
    return { date, times };
  });

  dates.sort((a, b) => a.date.localeCompare(b.date));
  return { weekOf, dates };
}

export const availabilityService = {
  async get(): Promise<Availability> {
    return readJson<Availability>("availability");
  },

  async set(body: SetAvailabilityBody): Promise<Availability> {
    const next = normalizeAvailability(body);
    return writeJson("availability", next);
  },

  async openSlots(): Promise<OpenSlot[]> {
    const availability = await readJson<Availability>("availability");
    const bookings = await readJson<Booking[]>("bookings");
    const taken = new Set(
      bookings
        .filter((booking) => booking.status !== "cancelled")
        .map((booking) => `${booking.date}T${booking.time}`),
    );

    return availability.dates
      .map((slot) => ({
        date: slot.date,
        times: slot.times.filter((time) => !taken.has(`${slot.date}T${time}`)),
      }))
      .filter((slot) => slot.times.length > 0);
  },

  async assertSlotOpen(date: string, time: string): Promise<void> {
    const availability = await readJson<Availability>("availability");
    const day = availability.dates.find((slot) => slot.date === date);
    if (!day || !day.times.includes(time)) {
      throw new AppError(409, "That date and time is not available");
    }

    const bookings = await readJson<Booking[]>("bookings");
    const alreadyBooked = bookings.some(
      (booking) =>
        booking.status !== "cancelled" &&
        booking.date === date &&
        booking.time === time,
    );
    if (alreadyBooked) {
      throw new AppError(409, "That date and time is already booked");
    }
  },
};
