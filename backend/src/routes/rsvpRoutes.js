import { createHash, timingSafeEqual } from "node:crypto";
import { validateRsvp } from "../services/rsvpValidator.js";
import { HttpError, readJson, sendJson } from "../utils/http.js";

const hash = (value) => createHash("sha256").update(value).digest();

export function createRsvpRoutes({ store, limiter, adminToken, trustProxy }) {
  function clientIp(req) {
    const forwarded = trustProxy && req.headers["x-forwarded-for"];
    return forwarded ? forwarded.split(",").at(-1).trim() : req.socket.remoteAddress;
  }

  /** Full guest list, for the host only. */
  async function listRsvps(req, res) {
    const given = req.headers.authorization ?? "";
    if (!adminToken || !timingSafeEqual(hash(given), hash(`Bearer ${adminToken}`))) {
      throw new HttpError(401, "Unauthorized.");
    }
    sendJson(res, 200, await store.list());
  }

  async function submitRsvp(req, res) {
    if (!limiter(clientIp(req))) {
      throw new HttpError(429, "Too many attempts. Please try again in a few minutes.");
    }
    const input = await readJson(req);
    const saved = await store.save(validateRsvp(input), input.id);
    sendJson(res, 200, { id: saved.id });
  }

  /** Public wishes: never exposes ids, attendance or guest counts. */
  async function listWishes(req, res) {
    const wishes = (await store.list())
      .filter((rsvp) => rsvp.message)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ name, message, color }) => ({ name, message, color }));
    sendJson(res, 200, wishes);
  }

  return {
    "/api/rsvps": { GET: listRsvps, POST: submitRsvp },
    "/api/wishes": { GET: listWishes },
  };
}
