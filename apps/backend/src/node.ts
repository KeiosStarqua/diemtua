import path from "node:path";
import { mkdirSync } from "node:fs";

import { serve } from "@hono/node-server";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import { createAuth } from "@diemtua/core/auth/create";
import * as schema from "@diemtua/core/db/schema";

import { createApp } from "./app";
import { parseOrigins, type Db } from "./runtime";

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is required");
}

const databasePath = process.env.DATABASE_PATH ?? "./data/diemtua.db";
if (databasePath !== ":memory:") {
  mkdirSync(path.dirname(databasePath), { recursive: true });
}

const sqlite = new Database(databasePath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

const db = drizzle(sqlite, { schema }) as unknown as Db;
migrate(db as never, {
  migrationsFolder:
    process.env.MIGRATIONS_DIR ?? path.resolve(import.meta.dirname, "../../web/migrations"),
});

const trustedOrigins = parseOrigins(
  process.env.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001",
);
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3002";
const app = createApp({
  db,
  auth: createAuth({ db, secret, baseURL, trustedOrigins }),
  trustedOrigins,
});

const port = Number(process.env.PORT ?? 3002);
serve({ fetch: app.fetch, port });
console.log(`Diem Tua API listening on http://localhost:${port}`);
