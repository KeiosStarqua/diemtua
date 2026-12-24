import { integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { Category } from "../../lib/categories";
import { user } from "./auth";

export const location = sqliteTable("location", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  categories: text("categories", { mode: "json" }).$type<Category[]>().notNull(),
  address: text("address").notNull(),
  district: text("district").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  phone: text("phone").notNull(),
  website: text("website"),
  hours: text("hours").notNull(),
  ageMin: integer("ageMin").notNull(),
  ageMax: integer("ageMax").notNull(),
  ageLabel: text("ageLabel").notNull(),
  verification: text("verification", {
    enum: ["verified", "unverified", "outdated"],
  }).notNull(),
  verifiedAt: text("verifiedAt").notNull(),
  source: text("source").notNull(),
  price: text("price").notNull(),
  description: text("description").notNull(),
  services: text("services", { mode: "json" }).$type<string[]>().notNull(),
  supportNeeds: text("supportNeeds", { mode: "json" }).$type<string[]>().notNull(),
  professionals: text("professionals", { mode: "json" })
    .$type<{ name: string; role: string; note?: string }[]>()
    .notNull(),
});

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
