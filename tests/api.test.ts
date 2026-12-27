import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";

const projectRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceDb = path.join(projectRoot, "db");

let tempDb = "";
let server: Server;
let baseUrl = "";

before(async () => {
  tempDb = await mkdtemp(path.join(tmpdir(), "ashlove-db-"));
  await cp(sourceDb, tempDb, { recursive: true });
  process.env.DB_DIR = tempDb;
  process.env.NODE_ENV = "test";

  const { createApp } = await import("../src/server.ts");
  const app = createApp();
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await rm(tempDb, { recursive: true, force: true });
});

async function json(pathname: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const body = await response.json();
  return { response, body };
}

test("GET /health returns ok", async () => {
  const { response, body } = await json("/health");
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
});

test("GET /openapi.json returns the OpenAPI spec", async () => {
  const { response, body } = await json("/openapi.json");
  assert.equal(response.status, 200);
  assert.equal(body.openapi, "3.0.3");
  assert.equal(body.info.title, "Ashlove Care API");
  assert.ok(body.paths["/api/bookings"]);
});

test("GET /docs serves Swagger UI", async () => {
  const response = await fetch(`${baseUrl}/docs/`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /swagger-ui/i);
});

test("POST /api/bookings writes a booking when the slot is open", async () => {
  const { response, body } = await json("/api/bookings", {
    method: "POST",
    body: JSON.stringify({
      name: "Jane Doe",
      email: "jane@example.com",
      date: "2026-12-30",
      time: "10:00",
      service: "Wellness consultation",
    }),
  });

  assert.equal(response.status, 201);
  assert.equal(body.email, "jane@example.com");

  const stored = JSON.parse(
    await readFile(path.join(tempDb, "bookings.json"), "utf8"),
  ) as Array<{ email: string }>;
  assert.equal(
    stored.some((booking) => booking.email === "jane@example.com"),
    true,
  );
});

test("POST /api/bookings rejects a time that is not available", async () => {
  const { response, body } = await json("/api/bookings", {
    method: "POST",
    body: JSON.stringify({
      name: "Jane Doe",
      email: "other@example.com",
      date: "2026-12-30",
      time: "18:00",
      service: "Wellness consultation",
    }),
  });

  assert.equal(response.status, 409);
  assert.match(body.error, /not available/);
});

test("POST /api/articles/:id/comments writes a comment", async () => {
  const { response, body } = await json("/api/articles/art_seed_2/comments", {
    method: "POST",
    body: JSON.stringify({
      name: "Jane Doe",
      email: "jane@example.com",
      body: "This is useful.",
    }),
  });

  assert.equal(response.status, 201);
  assert.equal(body.articleId, "art_seed_2");

  const stored = JSON.parse(
    await readFile(path.join(tempDb, "comments.json"), "utf8"),
  ) as Array<{ email: string }>;
  assert.equal(
    stored.some((comment) => comment.email === "jane@example.com"),
    true,
  );
});
