import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth";

export const savedLocation = sqliteTable(
  "savedLocation",
  {
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    locationId: text("locationId").notNull(),
    createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.locationId] })],
);

export const locationVerification = sqliteTable("locationVerification", {
  locationId: text("locationId").primaryKey(),
  status: text("status", { enum: ["verified", "unverified", "outdated"] }).notNull(),
  updatedBy: text("updatedBy").references(() => user.id, { onDelete: "set null" }),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});
