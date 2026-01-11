import { pgTable, text, serial, integer, boolean, timestamp, varchar, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth and Chat models from blueprints
export * from "./models/auth";
export * from "./models/chat";

export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  ownerId: varchar("owner_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  industry: text("industry"),
  city: text("city"),
  subscriptionPlan: text("subscription_plan", { enum: ["free", "pro", "business"] }).default("free").notNull(),
  address: text("address"),
  website: text("website"),
  logoUrl: text("logo_url"),
  coverImageUrl: text("cover_image_url"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  // Location fields for map
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  phone: text("phone"),
  openingHours: text("opening_hours"), // JSON string with hours
  // Admin override for trust score (null = use calculated value)
  trustScoreOverride: integer("trust_score_override"),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  authorId: varchar("author_id"), // Nullable for anonymous reviews
  authorName: text("author_name"), // Name for anonymous reviewers
  rating: integer("rating").notNull(),
  text: text("text").notNull(),
  category: text("category"), // service, quality, price
  status: text("status", { enum: ["pending", "published", "flagged"] }).default("pending").notNull(),
  sentimentScore: integer("sentiment_score"), // 0-100
  sentimentLabel: text("sentiment_label"), // positive, neutral, negative
  proofUrl: text("proof_url"),
  // Media attachments
  photoUrls: text("photo_urls"), // JSON array of photo URLs
  videoUrl: text("video_url"), // Video review URL
  mediaType: text("media_type", { enum: ["text", "photo", "video"] }).default("text").notNull(),
  // Quality score from business feedback
  qualityScore: integer("quality_score"), // 1-5 rating from business
  // Qualities - JSON array of { type: 'positive'|'negative', text: string }
  qualities: text("qualities"), // JSON array of quality traits
  createdAt: timestamp("created_at").defaultNow(),
});

// Common quality traits for reviews
export const REVIEW_QUALITIES = {
  positive: [
    { id: 'quality', text: 'Качество' },
    { id: 'service', text: 'Обслуживание' },
    { id: 'price', text: 'Цена' },
    { id: 'speed', text: 'Скорость' },
    { id: 'cleanliness', text: 'Чистота' },
    { id: 'professionalism', text: 'Профессионализм' },
    { id: 'communication', text: 'Коммуникация' },
    { id: 'location', text: 'Расположение' },
  ],
  negative: [
    { id: 'quality', text: 'Качество' },
    { id: 'service', text: 'Обслуживание' },
    { id: 'price', text: 'Цена' },
    { id: 'speed', text: 'Скорость' },
    { id: 'cleanliness', text: 'Чистота' },
    { id: 'rudeness', text: 'Грубость' },
    { id: 'waiting', text: 'Ожидание' },
    { id: 'location', text: 'Расположение' },
  ],
} as const;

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

// Author levels/tiers with different payment rates
export const AUTHOR_LEVELS = {
  novice: { name: "Новичок", minReviews: 0, paymentMultiplier: 1.0, icon: "User" },
  expert: { name: "Эксперт", minReviews: 10, paymentMultiplier: 1.25, icon: "Star" },
  insider: { name: "Инсайдер", minReviews: 50, paymentMultiplier: 1.5, icon: "Crown" },
  elite: { name: "Элита", minReviews: 100, paymentMultiplier: 2.0, icon: "Award" },
} as const;

export type AuthorLevel = keyof typeof AUTHOR_LEVELS;

// Payment rates in rubles
export const REVIEW_PAYMENTS = {
  base: 150, // Base payment for text review
  withPhoto: 200, // Payment for review with photos
  withVideo: 350, // Payment for review with video
} as const;

// Author system for paid reviews
export const authors = pgTable("authors", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(), // Links to auth.users.id
  balance: integer("balance").default(0).notNull(), // Balance in rubles (kopecks for precision)
  totalEarned: integer("total_earned").default(0).notNull(), // Total earned in rubles
  totalWithdrawn: integer("total_withdrawn").default(0).notNull(), // Total withdrawn
  reviewsCount: integer("reviews_count").default(0).notNull(), // Number of approved reviews
  level: text("level", { enum: ["novice", "expert", "insider", "elite"] }).default("novice").notNull(),
  videoReviewsCount: integer("video_reviews_count").default(0).notNull(),
  photoReviewsCount: integer("photo_reviews_count").default(0).notNull(),
  averageRating: doublePrecision("average_rating"), // Quality rating from businesses
  paymentDetails: text("payment_details"), // Bank card or wallet info
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const authorEarnings = pgTable("author_earnings", {
  id: serial("id").primaryKey(),
  authorId: integer("author_id").references(() => authors.id).notNull(),
  reviewId: integer("review_id").references(() => reviews.id),
  amount: integer("amount").notNull(), // Amount in rubles
  type: text("type", { enum: ["review", "bonus", "referral"] }).default("review").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const withdrawalRequests = pgTable("withdrawal_requests", {
  id: serial("id").primaryKey(),
  authorId: integer("author_id").references(() => authors.id).notNull(),
  amount: integer("amount").notNull(), // Amount in rubles
  status: text("status", { enum: ["pending", "processing", "completed", "rejected"] }).default("pending").notNull(),
  paymentDetails: text("payment_details").notNull(), // Where to send money
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow(),
  processedAt: timestamp("processed_at"),
});

// Author relations
export const authorsRelations = relations(authors, ({ one, many }) => ({
  user: one(users, { fields: [authors.userId], references: [users.id] }),
  earnings: many(authorEarnings),
  withdrawals: many(withdrawalRequests),
}));

export const authorEarningsRelations = relations(authorEarnings, ({ one }) => ({
  author: one(authors, { fields: [authorEarnings.authorId], references: [authors.id] }),
  review: one(reviews, { fields: [authorEarnings.reviewId], references: [reviews.id] }),
}));

export const withdrawalRequestsRelations = relations(withdrawalRequests, ({ one }) => ({
  author: one(authors, { fields: [withdrawalRequests.authorId], references: [authors.id] }),
}));

// Business Questions (Q&A system)
export const businessQuestions = pgTable("business_questions", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  authorId: varchar("author_id").notNull(), // User who asked the question
  question: text("question").notNull(),
  answer: text("answer"), // Business owner's answer
  answeredBy: varchar("answered_by"), // User who answered
  status: text("status", { enum: ["pending", "approved", "answered", "rejected"] }).default("pending").notNull(),
  isPublic: boolean("is_public").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  answeredAt: timestamp("answered_at"),
});

export const businessQuestionsRelations = relations(businessQuestions, ({ one }) => ({
  business: one(businesses, { fields: [businessQuestions.businessId], references: [businesses.id] }),
  author: one(users, { fields: [businessQuestions.authorId], references: [users.id] }),
}));

export const insertBusinessQuestionSchema = createInsertSchema(businessQuestions).omit({ id: true, createdAt: true, answeredAt: true });
export type BusinessQuestion = typeof businessQuestions.$inferSelect;
export type InsertBusinessQuestion = z.infer<typeof insertBusinessQuestionSchema>;

// Author schemas and types
export const insertAuthorSchema = createInsertSchema(authors).omit({ id: true, createdAt: true });
export const insertAuthorEarningSchema = createInsertSchema(authorEarnings).omit({ id: true, createdAt: true });
export const insertWithdrawalRequestSchema = createInsertSchema(withdrawalRequests).omit({ id: true, createdAt: true, processedAt: true });

export type Author = typeof authors.$inferSelect;
export type InsertAuthor = z.infer<typeof insertAuthorSchema>;
export type AuthorEarning = typeof authorEarnings.$inferSelect;
export type InsertAuthorEarning = z.infer<typeof insertAuthorEarningSchema>;
export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;
export type InsertWithdrawalRequest = z.infer<typeof insertWithdrawalRequestSchema>;

// Cities table for Russian cities
export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(), // Oblast, Krai, Republic, etc.
  federalDistrict: text("federal_district"), // Central, Northwestern, etc.
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  population: integer("population"),
  isRegionalCenter: boolean("is_regional_center").default(false),
});

// User preferences for city selection
export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  cityId: integer("city_id").references(() => cities.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const citiesRelations = relations(cities, ({ many }) => ({
  userPreferences: many(userPreferences),
}));

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, { fields: [userPreferences.userId], references: [users.id] }),
  city: one(cities, { fields: [userPreferences.cityId], references: [cities.id] }),
}));

export const insertCitySchema = createInsertSchema(cities).omit({ id: true });
export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({ id: true, createdAt: true, updatedAt: true });

export type City = typeof cities.$inferSelect;
export type InsertCity = z.infer<typeof insertCitySchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;

// Trust badges for businesses
export const businessBadges = pgTable("business_badges", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  badgeType: text("badge_type", { 
    enum: ["verified", "trusted_seller", "fast_response", "top_rated", "category_leader", "premium_support", "verified_purchase"]
  }).notNull(),
  awardedAt: timestamp("awarded_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // Some badges may expire
  metadata: text("metadata"), // JSON with additional info (e.g., category name for category_leader)
});

// Verification requests from businesses
export const verificationRequests = pgTable("verification_requests", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  type: text("type", { enum: ["documents", "address", "phone", "website"] }).notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).default("pending").notNull(),
  documentUrl: text("document_url"), // Uploaded proof document
  notes: text("notes"), // Business notes
  adminNotes: text("admin_notes"), // Admin feedback
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by"),
});

// Trust score history for tracking improvements
export const trustScoreHistory = pgTable("trust_score_history", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  score: integer("score").notNull(), // 0-100
  components: text("components"), // JSON breakdown of score components
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Business badges relations
export const businessBadgesRelations = relations(businessBadges, ({ one }) => ({
  business: one(businesses, { fields: [businessBadges.businessId], references: [businesses.id] }),
}));

export const verificationRequestsRelations = relations(verificationRequests, ({ one }) => ({
  business: one(businesses, { fields: [verificationRequests.businessId], references: [businesses.id] }),
}));

export const trustScoreHistoryRelations = relations(trustScoreHistory, ({ one }) => ({
  business: one(businesses, { fields: [trustScoreHistory.businessId], references: [businesses.id] }),
}));

// Badge types with their requirements
export const BADGE_REQUIREMENTS = {
  verified: { name: "Верифицирован", description: "Документы компании проверены", icon: "ShieldCheck" },
  trusted_seller: { name: "Надёжный продавец", description: "50+ положительных отзывов", icon: "Award", minReviews: 50, minRating: 4.0 },
  fast_response: { name: "Быстрый ответ", description: "Среднее время ответа менее 24ч", icon: "Zap", maxResponseTime: 24 },
  top_rated: { name: "Высокий рейтинг", description: "Рейтинг 4.5+ звёзд", icon: "Star", minRating: 4.5 },
  category_leader: { name: "Лидер категории", description: "Топ-3 в своей категории", icon: "Crown" },
  premium_support: { name: "Премиум поддержка", description: "Платный тариф с расширенной поддержкой", icon: "Headphones" },
  verified_purchase: { name: "Проверенные покупки", description: "Отзывы с подтверждением покупки", icon: "Receipt" },
} as const;

export const insertBusinessBadgeSchema = createInsertSchema(businessBadges).omit({ id: true, awardedAt: true });
export const insertVerificationRequestSchema = createInsertSchema(verificationRequests).omit({ id: true, submittedAt: true, reviewedAt: true });
export const insertTrustScoreHistorySchema = createInsertSchema(trustScoreHistory).omit({ id: true, recordedAt: true });

export type BusinessBadge = typeof businessBadges.$inferSelect;
export type InsertBusinessBadge = z.infer<typeof insertBusinessBadgeSchema>;
export type VerificationRequest = typeof verificationRequests.$inferSelect;
export type InsertVerificationRequest = z.infer<typeof insertVerificationRequestSchema>;
export type TrustScoreHistory = typeof trustScoreHistory.$inferSelect;
export type InsertTrustScoreHistory = z.infer<typeof insertTrustScoreHistorySchema>;
export type BadgeType = keyof typeof BADGE_REQUIREMENTS;

// Site visits tracking for analytics
export const siteVisits = pgTable("site_visits", {
  id: serial("id").primaryKey(),
  visitorId: varchar("visitor_id").notNull(), // Anonymous or user ID
  userId: varchar("user_id"), // If authenticated
  page: text("page").notNull(), // Page URL visited
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  ipHash: varchar("ip_hash"), // Hashed for privacy
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSiteVisitSchema = createInsertSchema(siteVisits).omit({ id: true, createdAt: true });
export type SiteVisit = typeof siteVisits.$inferSelect;
export type InsertSiteVisit = z.infer<typeof insertSiteVisitSchema>;

// Review Appeals - for users to contest removed/moderated reviews
export const reviewAppeals = pgTable("review_appeals", {
  id: serial("id").primaryKey(),
  reviewId: integer("review_id"), // Optional - may not have exact ID
  userId: varchar("user_id"), // If authenticated
  contactEmail: text("contact_email").notNull(),
  reason: text("reason").notNull(), // 20-1000 chars
  status: varchar("status").default("open").notNull(), // open, in_review, resolved
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertReviewAppealSchema = createInsertSchema(reviewAppeals)
  .omit({ id: true, createdAt: true, resolvedAt: true, adminNotes: true, status: true })
  .extend({
    contactEmail: z.string().email("Введите корректный email"),
    reason: z.string().min(20, "Минимум 20 символов").max(1000, "Максимум 1000 символов"),
  });
export type ReviewAppeal = typeof reviewAppeals.$inferSelect;
export type InsertReviewAppeal = z.infer<typeof insertReviewAppealSchema>;

// Fraud Reports - for reporting fake reviews and violations
export const fraudReports = pgTable("fraud_reports", {
  id: serial("id").primaryKey(),
  reporterId: varchar("reporter_id"), // If authenticated
  violationType: varchar("violation_type").notNull(), // fake_positive, fake_negative, multiple_accounts, bribery, other
  description: text("description").notNull(), // 50-1500 chars
  evidenceUrl: text("evidence_url"), // Optional URL to evidence
  businessId: integer("business_id"), // Optional - related business
  reviewId: integer("review_id"), // Optional - specific review
  contactEmail: text("contact_email").notNull(),
  status: varchar("status").default("open").notNull(), // open, in_review, resolved
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const VIOLATION_TYPES = {
  fake_positive: "Фейковые положительные отзывы",
  fake_negative: "Фейковые негативные отзывы (чёрный PR)",
  multiple_accounts: "Множественные аккаунты",
  bribery: "Подкуп за отзывы",
  bot_activity: "Бот-активность",
  other: "Другое нарушение",
} as const;

export const insertFraudReportSchema = createInsertSchema(fraudReports)
  .omit({ id: true, createdAt: true, resolvedAt: true, adminNotes: true, status: true })
  .extend({
    contactEmail: z.string().email("Введите корректный email"),
    description: z.string().min(50, "Минимум 50 символов").max(1500, "Максимум 1500 символов"),
    violationType: z.enum(["fake_positive", "fake_negative", "multiple_accounts", "bribery", "bot_activity", "other"]),
    evidenceUrl: z.string().url("Введите корректную ссылку").optional().or(z.literal("")),
  });
export type FraudReport = typeof fraudReports.$inferSelect;
export type InsertFraudReport = z.infer<typeof insertFraudReportSchema>;
export type ViolationType = keyof typeof VIOLATION_TYPES;

// External Review Platforms (Яндекс Отзывы, Отзовик, etc.)
export const externalPlatforms = pgTable("external_platforms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(), // "Яндекс Отзывы", "Отзовик", "2ГИС"
  slug: text("slug").notNull().unique(), // "yandex", "otzovik", "2gis", "wikick"
  logoUrl: text("logo_url"),
  baseUrl: text("base_url"), // "https://yandex.ru/maps/org/"
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  isSystemPlatform: boolean("is_system_platform").default(false).notNull(), // true for Wikick (auto-calculated)
});

export const insertExternalPlatformSchema = createInsertSchema(externalPlatforms).omit({ id: true });
export type ExternalPlatform = typeof externalPlatforms.$inferSelect;
export type InsertExternalPlatform = z.infer<typeof insertExternalPlatformSchema>;

// Business External Ratings - ratings from other platforms
export const businessExternalRatings = pgTable("business_external_ratings", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  platformId: integer("platform_id").references(() => externalPlatforms.id).notNull(),
  externalUrl: text("external_url"), // Link to business on that platform
  rating: doublePrecision("rating"), // Rating (e.g., 4.7)
  reviewCount: integer("review_count"), // Number of reviews on that platform
  lastUpdatedAt: timestamp("last_updated_at").defaultNow(),
  updatedBy: varchar("updated_by"), // Who updated (userId or "system" for auto-sync)
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBusinessExternalRatingSchema = createInsertSchema(businessExternalRatings)
  .omit({ id: true, createdAt: true, lastUpdatedAt: true })
  .extend({
    rating: z.number().min(0).max(5).optional(),
    reviewCount: z.number().int().min(0).optional(),
    externalUrl: z.string().url("Введите корректную ссылку").optional().or(z.literal("")),
  });
export type BusinessExternalRating = typeof businessExternalRatings.$inferSelect;
export type InsertBusinessExternalRating = z.infer<typeof insertBusinessExternalRatingSchema>;

// Pre-defined platforms
export const EXTERNAL_PLATFORMS = {
  yandex: { name: "Яндекс Карты", slug: "yandex", logoUrl: "/platforms/yandex.svg" },
  otzovik: { name: "Отзовик", slug: "otzovik", logoUrl: "/platforms/otzovik.svg" },
  "2gis": { name: "2ГИС", slug: "2gis", logoUrl: "/platforms/2gis.svg" },
  google: { name: "Google Maps", slug: "google", logoUrl: "/platforms/google.svg" },
  flamp: { name: "Flamp", slug: "flamp", logoUrl: "/platforms/flamp.svg" },
  zoon: { name: "Zoon", slug: "zoon", logoUrl: "/platforms/zoon.svg" },
} as const;

// Site Settings - global site configuration (admin only)
export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: varchar("updated_by"),
});

export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({ id: true, updatedAt: true });
export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = z.infer<typeof insertSiteSettingSchema>;

// AI-generated business insights
export const businessInsights = pgTable("business_insights", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  type: text("type", { 
    enum: ["pattern", "recommendation", "trend", "alert", "comparison"] 
  }).notNull(),
  category: text("category"), // service, price, quality, timing, staff, etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity", { enum: ["low", "medium", "high"] }).default("medium").notNull(),
  actionable: boolean("actionable").default(true).notNull(),
  suggestedAction: text("suggested_action"),
  metrics: text("metrics"), // JSON with supporting data
  affectedReviews: integer("affected_reviews").default(0).notNull(), // How many reviews mentioned this
  percentageOfTotal: doublePrecision("percentage_of_total"), // What % of reviews this affects
  isRead: boolean("is_read").default(false).notNull(),
  isActioned: boolean("is_actioned").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // Some insights may become stale
});

export const insertBusinessInsightSchema = createInsertSchema(businessInsights).omit({ id: true, createdAt: true });
export type BusinessInsight = typeof businessInsights.$inferSelect;
export type InsertBusinessInsight = z.infer<typeof insertBusinessInsightSchema>;

// Business bonuses for review authors (loyalty program)
export const authorBonuses = pgTable("author_bonuses", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  authorId: integer("author_id").references(() => authors.id).notNull(),
  type: text("type", { enum: ["discount", "freebie", "cashback", "points"] }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  value: text("value").notNull(), // "10%", "500 RUB", "Free coffee"
  code: text("code"), // Promo code if applicable
  expiresAt: timestamp("expires_at"),
  isRedeemed: boolean("is_redeemed").default(false).notNull(),
  redeemedAt: timestamp("redeemed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuthorBonusSchema = createInsertSchema(authorBonuses).omit({ id: true, createdAt: true, redeemedAt: true });
export type AuthorBonus = typeof authorBonuses.$inferSelect;
export type InsertAuthorBonus = z.infer<typeof insertAuthorBonusSchema>;

// Reputation trends history for tracking changes
export const reputationTrends = pgTable("reputation_trends", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  date: timestamp("date").notNull(),
  averageRating: doublePrecision("average_rating").notNull(),
  reviewCount: integer("review_count").notNull(),
  positivePercentage: doublePrecision("positive_percentage"),
  negativePercentage: doublePrecision("negative_percentage"),
  npsScore: integer("nps_score"), // Net Promoter Score
  responseRate: doublePrecision("response_rate"), // % of reviews responded to
  avgResponseTime: integer("avg_response_time"), // Hours to respond
});

export const insertReputationTrendSchema = createInsertSchema(reputationTrends).omit({ id: true });
export type ReputationTrend = typeof reputationTrends.$inferSelect;
export type InsertReputationTrend = z.infer<typeof insertReputationTrendSchema>;

// Business Claims - for users to claim ownership of a business
export const businessClaims = pgTable("business_claims", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id).notNull(),
  userId: varchar("user_id").notNull(), // User claiming the business
  status: text("status", { enum: ["pending", "approved", "rejected"] }).default("pending").notNull(),
  // Verification data
  inn: text("inn"), // ИНН компании
  ogrn: text("ogrn"), // ОГРН
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  position: text("position"), // Должность заявителя
  documentUrl: text("document_url"), // Загруженный документ (выписка ЕГРЮЛ, доверенность)
  message: text("message"), // Дополнительные комментарии
  // Admin response
  adminNotes: text("admin_notes"),
  reviewedBy: varchar("reviewed_by"),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const businessClaimsRelations = relations(businessClaims, ({ one }) => ({
  business: one(businesses, { fields: [businessClaims.businessId], references: [businesses.id] }),
  user: one(users, { fields: [businessClaims.userId], references: [users.id] }),
}));

export const insertBusinessClaimSchema = createInsertSchema(businessClaims)
  .omit({ id: true, createdAt: true, reviewedAt: true, adminNotes: true, reviewedBy: true, status: true })
  .extend({
    inn: z.string().regex(/^\d{10}$|^\d{12}$/, "ИНН должен содержать 10 или 12 цифр").optional(),
    ogrn: z.string().regex(/^\d{13}$|^\d{15}$/, "ОГРН должен содержать 13 или 15 цифр").optional(),
    contactEmail: z.string().email("Введите корректный email").optional(),
    contactPhone: z.string().min(10, "Введите корректный номер телефона").optional(),
  });
export type BusinessClaim = typeof businessClaims.$inferSelect;
export type InsertBusinessClaim = z.infer<typeof insertBusinessClaimSchema>;
