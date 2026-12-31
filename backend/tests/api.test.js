import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.js";

let dir, server, base;

const rsvp = { name: "Dina", attendance: "yes", guests: 2, color: "sage", message: "Happy birthday!" };
const post = (body, url = base) =>
  fetch(`${url}/api/rsvps`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const adminList = async () =>
  (await fetch(`${base}/api/rsvps`, { headers: { Authorization: "Bearer secret" } })).json();

async function start(overrides = {}) {
  const app = createApp({
    adminToken: "secret",
    trustProxy: false,
    frontendDir: path.join(dir, "public"),
    dataFile: path.join(dir, "data/rsvps.json"),
    rateLimit: { max: 1000, windowMs: 60000 },
    ...overrides,
  });
  await new Promise((resolve) => app.listen(0, "127.0.0.1", resolve));
  return { app, url: `http://127.0.0.1:${app.address().port}` };
}

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "rsvp-"));
  await mkdir(path.join(dir, "public"));
  await writeFile(path.join(dir, "public/index.html"), "<h1>hi</h1>");
  await writeFile(path.join(dir, "public/song.mp3"), "0123456789");
  await writeFile(path.join(dir, "secret.txt"), "private");
  ({ app: server, url: base } = await start());
});

after(async () => {
  server.close();
  await rm(dir, { recursive: true, force: true });
});

test("saves an RSVP and publishes only the wish", async () => {
  const response = await post(rsvp);
  assert.equal(response.status, 200);
  assert.ok((await response.json()).id);

  const wishes = await (await fetch(`${base}/api/wishes`)).json();
  assert.deepEqual(wishes, [{ name: "Dina", message: "Happy birthday!", color: "sage" }]);
});

test("sending again with the same id updates instead of duplicating", async () => {
  const { id } = await (await post({ ...rsvp, name: "Budi" })).json();
  const before = (await adminList()).length;
  await post({ ...rsvp, id, name: "Budi", attendance: "no" });

  const list = await adminList();
  assert.equal(list.length, before);
  const saved = list.find((item) => item.id === id);
  assert.equal(saved.attendance, "no");
  assert.equal(saved.guests, 0);
});

test("simultaneous RSVPs are all kept", async () => {
  const before = (await adminList()).length;
  await Promise.all(Array.from({ length: 20 }, (_, i) => post({ ...rsvp, name: `Guest ${i}` })));
  assert.equal((await adminList()).length, before + 20);
});

test("rejects invalid input", async () => {
  const invalid = [
    null,
    { ...rsvp, name: "  " },
    { ...rsvp, name: "x".repeat(61) },
    { ...rsvp, attendance: "perhaps" },
    { ...rsvp, guests: 99 },
    { ...rsvp, guests: "2" },
    { ...rsvp, color: "black" },
    { ...rsvp, message: "x".repeat(301) },
  ];
  for (const body of invalid) assert.equal((await post(body)).status, 400);

  assert.equal((await post({ ...rsvp, message: "x".repeat(20000) })).status, 413);
  assert.equal((await fetch(`${base}/api/rsvps`, { method: "POST", body: "{}" })).status, 415);
});

test("guest list needs the admin token, and is off when none is set", async () => {
  assert.equal((await fetch(`${base}/api/rsvps`)).status, 401);

  const { app, url } = await start({ adminToken: "" });
  const response = await fetch(`${url}/api/rsvps`, { headers: { Authorization: "Bearer " } });
  assert.equal(response.status, 401);
  app.close();
});

test("rate limits submissions", async () => {
  const { app, url } = await start({ rateLimit: { max: 2, windowMs: 60000 } });
  const statuses = [];
  for (let i = 0; i < 3; i++) statuses.push((await post(rsvp, url)).status);
  assert.deepEqual(statuses, [200, 200, 429]);
  app.close();
});

test("serves frontend files with byte ranges", async () => {
  assert.equal(await (await fetch(`${base}/`)).text(), "<h1>hi</h1>");
  assert.equal((await fetch(`${base}/missing.js`)).status, 404);

  const partial = await fetch(`${base}/song.mp3`, { headers: { Range: "bytes=2-4" } });
  assert.equal(partial.status, 206);
  assert.equal(await partial.text(), "234");
  const invalid = await fetch(`${base}/song.mp3`, { headers: { Range: "bytes=50-" } });
  assert.equal(invalid.status, 416);
});

test("never serves files outside the frontend folder", async () => {
  // http.request keeps the raw path; fetch would normalise the dots away.
  for (const target of ["/../secret.txt", "/..%2fsecret.txt", "/..%5csecret.txt"]) {
    const status = await new Promise((resolve, reject) => {
      http.get(`${base}`, { path: target }, (res) => {
        res.resume();
        resolve(res.statusCode);
      }).on("error", reject);
    });
    assert.equal(status, 404, target);
  }
});
