import { AppError } from "../errors.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}$/;

export function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new AppError(400, `${field} is required`);
  }
  return value.trim();
}

export function requireEmail(value: unknown): string {
  const email = requireString(value, "email").toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new AppError(400, "email must be a valid address");
  }
  return email;
}

export function requireDate(value: unknown, field = "date"): string {
  const date = requireString(value, field);
  if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    throw new AppError(400, `${field} must be YYYY-MM-DD`);
  }
  return date;
}

export function requireTime(value: unknown, field = "time"): string {
  const time = requireString(value, field);
  if (!TIME_PATTERN.test(time)) {
    throw new AppError(400, `${field} must be HH:MM`);
  }
  return time;
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}
