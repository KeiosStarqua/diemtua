import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth";

export const review = sqliteTable(
  "review",
  {
    id: text("id").primaryKey(),
    locationId: text("locationId").notNull(),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    author: text("author").notNull(),
    anonymous: integer("anonymous", { mode: "boolean" }).notNull().default(false),
    overall: real("overall").notNull(),
    quality: integer("quality").notNull(),
    communication: integer("communication").notNull(),
    environment: integer("environment").notNull(),
    transparency: integer("transparency").notNull(),
    text: text("text").notNull(),
    providerReply: text("providerReply"),
    status: text("status", { enum: ["pending", "published"] })
      .notNull()
      .default("pending"),
    createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("review_locationId_status_idx").on(table.locationId, table.status),
    index("review_userId_idx").on(table.userId),
  ],
);
