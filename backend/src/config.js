import path from "node:path";
import { fileURLToPath } from "node:url";

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const config = {
  port: Number(process.env.PORT) || 3000,
  adminToken: process.env.ADMIN_TOKEN || "",
  trustProxy: process.env.TRUST_PROXY === "1",
  frontendDir: path.resolve(backendDir, "../frontend"),
  dataFile: path.join(backendDir, "data/rsvps.json"),
  rateLimit: { max: 20, windowMs: 10 * 60 * 1000 },
};
