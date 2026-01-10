import { sql } from "drizzle-orm";
import { index, jsonb, pgTable, timestamp, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  passwordHash: varchar("password_hash"), // For email/password auth
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  phone: varchar("phone"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ["user", "admin"] }).default("user").notNull(),
  accountType: varchar("account_type", { enum: ["user", "business", "author"] }).default("user").notNull(),
  // OAuth provider info
  authProvider: varchar("auth_provider", { enum: ["email", "replit", "yandex", "vk", "telegram"] }).default("email"),
  yandexId: varchar("yandex_id").unique(),
  vkId: varchar("vk_id").unique(),
  telegramId: varchar("telegram_id").unique(),
  // Email verification
  emailVerified: boolean("email_verified").default(false),
  emailVerificationToken: varchar("email_verification_token"),
  passwordResetToken: varchar("password_reset_token"),
  passwordResetExpires: timestamp("password_reset_expires"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Schemas for registration
export const emailRegisterSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(6, "Пароль должен быть минимум 6 символов"),
  firstName: z.string().min(1, "Укажите имя"),
  lastName: z.string().optional(),
  accountType: z.enum(["user", "business", "author"]).default("user"),
});

export const emailLoginSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type EmailRegister = z.infer<typeof emailRegisterSchema>;
export type EmailLogin = z.infer<typeof emailLoginSchema>;
