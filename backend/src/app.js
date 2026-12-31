import http from "node:http";
import { createRateLimiter } from "./middleware/rateLimit.js";
import { createStaticHandler } from "./middleware/staticFiles.js";
import { createRsvpRoutes } from "./routes/rsvpRoutes.js";
import { createRsvpStore } from "./services/rsvpStore.js";
import { HttpError, sendJson } from "./utils/http.js";

export function createApp(config) {
  const routes = createRsvpRoutes({
    store: createRsvpStore(config.dataFile),
    limiter: createRateLimiter(config.rateLimit),
    adminToken: config.adminToken,
    trustProxy: config.trustProxy,
  });
  const serveStatic = createStaticHandler(config.frontendDir);

  return http.createServer(async (req, res) => {
    try {
      const pathname = req.url.split("?")[0];

      if (!pathname.startsWith("/api/")) {
        await serveStatic(req, res, pathname);
        return;
      }

      const methods = routes[pathname];
      if (!methods) throw new HttpError(404, "Not found.");
      const handler = methods[req.method];
      if (!handler) throw new HttpError(405, "Method not allowed.");
      await handler(req, res);
    } catch (error) {
      const known = error instanceof HttpError;
      if (!known) console.error(error);
      if (res.headersSent) {
        res.destroy();
        return;
      }
      sendJson(res, known ? error.status : 500, {
        error: known ? error.message : "Something went wrong.",
      });
    }
  });
}
