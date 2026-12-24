import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { Category } from "../../lib/categories";

import { user } from "./auth";

export const contribution = sqliteTable(
  "contribution",
  {
    id: text("id").primaryKey(),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    categories: text("categories", { mode: "json" }).$type<Category[]>().notNull(),
    address: text("address").notNull(),
    lat: real("lat"),
    lng: real("lng"),
    phone: text("phone").notNull(),
    services: text("services").notNull(),
    source: text("source").notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    submittedAt: integer("submittedAt", { mode: "timestamp_ms" }).notNull(),
    submittedBy: text("submittedBy").notNull(),
  },
  (table) => [
    index("contribution_userId_idx").on(table.userId),
    index("contribution_status_idx").on(table.status),
  ],
);

export const report = sqliteTable("report", {
  id: text("id").primaryKey(),
  locationId: text("locationId").notNull(),
  locationName: text("locationName").notNull(),
  reason: text("reason").notNull(),
  details: text("details").notNull(),
  submittedAt: integer("submittedAt", { mode: "timestamp_ms" }).notNull(),
  userId: text("userId").references(() => user.id, { onDelete: "set null" }),
});
