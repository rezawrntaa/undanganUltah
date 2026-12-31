import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { HttpError } from "../utils/http.js";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
};

/** Safari needs byte ranges to play audio. Returns null when none was asked for. */
function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!match || (!match[1] && !match[2])) return null;

  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return { start, end, valid: start <= end && start < size };
}

export function createStaticHandler(rootDir) {
  const root = path.resolve(rootDir);

  return async function serveStatic(req, res, pathname) {
    if (req.method !== "GET" && req.method !== "HEAD") {
      throw new HttpError(405, "Method not allowed.");
    }

    let relative;
    try {
      relative = decodeURIComponent(pathname);
    } catch {
      throw new HttpError(400, "Invalid URL.");
    }
    if (relative.includes("\0")) throw new HttpError(400, "Invalid URL.");
    if (relative.endsWith("/")) relative += "index.html";

    const file = path.join(root, relative);
    if (!file.startsWith(root + path.sep)) throw new HttpError(404, "Not found.");

    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) throw new HttpError(404, "Not found.");

    const headers = {
      "Content-Type": MIME_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Accept-Ranges": "bytes",
    };

    const range = parseRange(req.headers.range, info.size);
    if (range && !range.valid) {
      res.writeHead(416, { "Content-Range": `bytes */${info.size}` });
      res.end();
      return;
    }

    if (range) {
      headers["Content-Range"] = `bytes ${range.start}-${range.end}/${info.size}`;
      headers["Content-Length"] = range.end - range.start + 1;
    } else {
      headers["Content-Length"] = info.size;
    }
    res.writeHead(range ? 206 : 200, headers);

    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const options = range ? { start: range.start, end: range.end } : {};
    // Browsers often cancel audio downloads halfway; that is not a server error.
    await pipeline(createReadStream(file, options), res).catch((error) => {
      if (error.code !== "ERR_STREAM_PREMATURE_CLOSE") throw error;
    });
  };
}
