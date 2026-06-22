import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const inspectionsTable = pgTable("inspections", {
  id: serial("id").primaryKey(),
  wardId: text("ward_id").notNull(),
  cityId: text("city_id").notNull(),
  siteName: text("site_name").notNull(),
  sourceType: text("source_type").notNull(),
  findings: text("findings").notNull(),
  severity: text("severity").notNull(),
  officerName: text("officer_name").notNull(),
  actionTaken: text("action_taken"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInspectionSchema = createInsertSchema(inspectionsTable).omit({ id: true, createdAt: true });
export type InsertInspection = z.infer<typeof insertInspectionSchema>;
export type Inspection = typeof inspectionsTable.$inferSelect;
