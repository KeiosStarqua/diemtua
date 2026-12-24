import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { ArticleKind, ArticleSection, KnowledgeCategory } from "../../lib/knowledge";

export const article = sqliteTable("article", {
  slug: text("slug").primaryKey(),
  kind: text("kind", { enum: ["research", "guidance", "experience"] }).$type<ArticleKind>().notNull(),
  category: text("category").$type<KnowledgeCategory>().notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  author: text("author").notNull(),
  reviewer: text("reviewer"),
  publishedAt: text("publishedAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
  readMinutes: integer("readMinutes").notNull(),
  references: text("references", { mode: "json" }).$type<string[]>().notNull(),
  sections: text("sections", { mode: "json" }).$type<ArticleSection[]>().notNull(),
});
