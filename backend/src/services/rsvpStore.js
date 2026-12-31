import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/** Keeps RSVPs in one JSON file. */
export function createRsvpStore(file) {
  let queue = Promise.resolve();

  async function list() {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  }

  async function write(rsvps) {
    // Write to a temporary file first, so a crash cannot leave a half-written list.
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.tmp`;
    await writeFile(temporary, JSON.stringify(rsvps, null, 2));
    await rename(temporary, file);
  }

  /** Updates the RSVP with this id, or adds a new one. */
  function save(rsvp, id) {
    const task = queue.then(async () => {
      const rsvps = await list();
      const now = new Date().toISOString();
      const index = rsvps.findIndex((item) => item.id === id);

      const saved =
        index >= 0
          ? { ...rsvps[index], ...rsvp, updatedAt: now }
          : { id: randomUUID(), ...rsvp, createdAt: now, updatedAt: now };

      if (index >= 0) rsvps[index] = saved;
      else rsvps.push(saved);

      await write(rsvps);
      return saved;
    });
    // Saves run one at a time; a failed save must not block the next one.
    queue = task.catch(() => {});
    return task;
  }

  return { list, save };
}
