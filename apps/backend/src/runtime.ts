import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type { createAuth } from "@diemtua/core/auth/create";
import type * as schema from "@diemtua/core/db/schema";

export type Db = BetterSQLite3Database<typeof schema>;
export type Auth = ReturnType<typeof createAuth>;
export type Runtime = {
  db: Db;
  auth: Auth;
  trustedOrigins: string[];
};

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "parent" | "admin";
};

export function parseOrigins(value: string | undefined): string[] {
  return [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  ];
}
