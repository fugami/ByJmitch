import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Unified posts table that replaces both feedItems and showcaseProjects
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // "ship" or "showcase"
  categories: jsonb("categories").$type<string[]>().notNull(), // For both ship and showcase posts
  clientType: text("client_type"), // For showcase posts - "Client" or "Personal"
  isPrivate: boolean("is_private").default(false).notNull(),
  details: jsonb("details"), // For ship posts - flexible metadata
  stats: jsonb("stats"), // For showcase posts - download count, rating, etc.
  imageUrl: text("image_url"),
  imageUrls: jsonb("image_urls").$type<string[]>(),
  voiceRecordingUrl: text("voice_recording_url"),
  transcript: text("transcript"),
  organizedTranscript: text("organized_transcript"), // For showcase posts
  date: text("date"), // For showcase posts - project date
  duration: text("duration"), // For showcase posts
  tools: text("tools"), // For showcase posts
  videoUrl: text("video_url"), // For video links (YouTube, Loom, Instagram, Twitter)
  timestamp: timestamp("timestamp").defaultNow().notNull(), // Creation timestamp
});

// Keep legacy tables for now to avoid breaking existing data during migration
export const feedItems = pgTable("feed_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  isShowcase: boolean("is_showcase").default(false).notNull(),
  isPrivate: boolean("is_private").default(false).notNull(),
  details: jsonb("details"),
  imageUrl: text("image_url"),
  imageUrls: jsonb("image_urls").$type<string[]>(),
  voiceRecordingUrl: text("voice_recording_url"),
  transcript: text("transcript"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const showcaseProjects = pgTable("showcase_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  projectType: text("project_type").notNull(),
  clientType: text("client_type").notNull(), // "Client" or "Personal"
  imageUrl: text("image_url"),
  imageUrls: jsonb("image_urls").$type<string[]>(),
  voiceRecordingUrl: text("voice_recording_url"),
  transcript: text("transcript"),
  organizedTranscript: text("organized_transcript"),
  date: text("date").notNull(),
  duration: text("duration"),
  tools: text("tools"),
  stats: jsonb("stats"), // For download count, rating, etc.
});

export const activityData = pgTable("activity_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull().unique(), // YYYY-MM-DD format
  shipCount: integer("ship_count").default(0).notNull(),
});

// New unified post schemas
export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  timestamp: true,
});

export const insertShipPostSchema = insertPostSchema.extend({
  type: z.literal("ship"),
  categories: z.array(z.string()).min(1, "At least one category is required"),
}).omit({
  clientType: true,
  organizedTranscript: true,
  date: true,
  duration: true,
  tools: true,
  stats: true,
});

export const insertShowcasePostSchema = insertPostSchema.extend({
  type: z.literal("showcase"),
  categories: z.array(z.string()).min(1, "At least one category is required"),
  clientType: z.string().min(1),
  date: z.string().min(1),
}).omit({
  details: true,
});

// Legacy schemas - keep for backward compatibility during migration
export const insertFeedItemSchema = createInsertSchema(feedItems).omit({
  id: true,
  timestamp: true,
});

export const insertShowcaseProjectSchema = createInsertSchema(showcaseProjects).omit({
  id: true,
});

export const insertActivityDataSchema = createInsertSchema(activityData).omit({
  id: true,
});

// New unified types
export type InsertPost = z.infer<typeof insertPostSchema>;
export type InsertShipPost = z.infer<typeof insertShipPostSchema>;
export type InsertShowcasePost = z.infer<typeof insertShowcasePostSchema>;
export type Post = typeof posts.$inferSelect;

// Legacy types - keep for backward compatibility
export type InsertFeedItem = z.infer<typeof insertFeedItemSchema>;
export type FeedItem = typeof feedItems.$inferSelect;

export type InsertShowcaseProject = z.infer<typeof insertShowcaseProjectSchema>;
export type ShowcaseProject = typeof showcaseProjects.$inferSelect;

export type InsertActivityData = z.infer<typeof insertActivityDataSchema>;
export type ActivityData = typeof activityData.$inferSelect;
