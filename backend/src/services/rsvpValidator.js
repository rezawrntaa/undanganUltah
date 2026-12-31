import { HttpError } from "../utils/http.js";

const ATTENDANCE = ["yes", "maybe", "no"];
const COLORS = ["", "pastel", "baby-blue", "baby-yellow", "sage", "baby-pink"];
const MAX_GUESTS = 5;

function text(value, label, maxLength) {
  if (typeof value !== "string") throw new HttpError(400, `${label} must be text.`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${label} can be at most ${maxLength} characters.`);
  }
  return trimmed;
}

/** Returns a clean RSVP, or throws an HttpError that explains what is wrong. */
export function validateRsvp(input) {
  if (!input || typeof input !== "object") throw new HttpError(400, "Invalid RSVP.");

  const name = text(input.name, "Name", 60);
  if (!name) throw new HttpError(400, "Please enter your name.");
  if (!ATTENDANCE.includes(input.attendance)) {
    throw new HttpError(400, "Please tell us whether you can come.");
  }

  const coming = input.attendance !== "no";
  const guests = coming ? input.guests : 0;
  if (coming && !(Number.isInteger(guests) && guests >= 1 && guests <= MAX_GUESTS)) {
    throw new HttpError(400, `Number of guests must be between 1 and ${MAX_GUESTS}.`);
  }

  const color = input.color ?? "";
  if (!COLORS.includes(color)) throw new HttpError(400, "Unknown outfit color.");

  return {
    name,
    attendance: input.attendance,
    guests,
    color,
    message: text(input.message ?? "", "Message", 300),
  };
}
