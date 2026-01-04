import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth and Chat models from blueprints
export * from "./models/auth";
export * from "./models/chat";

export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  ownerId: varchar("owner_id").notNull(), // Changed to varchar to match auth.users.id (UUID)
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  subscriptionPlan: text("subscription_plan", { enum: ["free", "pro", "business"] }).default("free").notNull(),
  address: text("address"),
  website: text("website"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  authorId: varchar("author_id").notNull(), // Changed to varchar to match auth.users.id
  rating: integer("rating").notNull(),
  text: text("text").notNull(),
  category: text("category"), // service, quality, price
  status: text("status", { enum: ["pending", "published", "flagged"] }).default("pending").notNull(),
  sentimentScore: integer("sentiment_score"), // 0-100
  sentimentLabel: text("sentiment_label"), // positive, neutral, negative
  proofUrl: text("proof_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const responses = pgTable("responses", {
  id: serial("id").primaryKey(),
  reviewId: integer("review_id").references(() => reviews.id).notNull(),
  authorId: varchar("author_id").notNull(), // Changed to varchar to match auth.users.id
  text: text("text").notNull(),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// We need to import 'users' from ./models/auth to use in relations
import { users } from "./models/auth";

export const usersRelations = relations(users, ({ one, many }) => ({
  businesses: many(businesses),
  reviews: many(reviews),
  responses: many(responses),
}));

export const businessesRelations = relations(businesses, ({ one, many }) => ({
  owner: one(users, { fields: [businesses.ownerId], references: [users.id] }),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one, many }) => ({
  business: one(businesses, { fields: [reviews.businessId], references: [businesses.id] }),
  author: one(users, { fields: [reviews.authorId], references: [users.id] }),
  responses: many(responses),
}));

export const responsesRelations = relations(responses, ({ one }) => ({
  review: one(reviews, { fields: [responses.reviewId], references: [reviews.id] }),
  author: one(users, { fields: [responses.authorId], references: [users.id] }),
}));

export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true, createdAt: true });
export const clientInsertBusinessSchema = insertBusinessSchema.omit({ ownerId: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export const insertResponseSchema = createInsertSchema(responses).omit({ id: true, createdAt: true });

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type ClientInsertBusiness = z.infer<typeof clientInsertBusinessSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Response = typeof responses.$inferSelect;
export type InsertResponse = z.infer<typeof insertResponseSchema>;
