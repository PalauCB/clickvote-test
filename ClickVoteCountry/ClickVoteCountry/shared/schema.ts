import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  bigint,
  index,
  integer,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  real,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table (required for Replit Auth, extended with game data)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // Game data
  level: integer("level").notNull().default(1),
  xp: bigint("xp", { mode: 'number' }).notNull().default(0),
  totalClicks: bigint("total_clicks", { mode: 'number' }).notNull().default(0),
  rebirthCount: integer("rebirth_count").notNull().default(0),
  xpMultiplier: real("xp_multiplier").notNull().default(1.0),
  lastLoginAt: timestamp("last_login_at").defaultNow(),
  lastClickAt: timestamp("last_click_at"),
  acceptedTerms: timestamp("accepted_terms"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Countries table
export const countries = pgTable("countries", {
  id: varchar("id").primaryKey(),
  name: varchar("name").notNull(),
  flag: varchar("flag").notNull(), // emoji flag
  totalPoints: bigint("total_points", { mode: 'number' }).notNull().default(0),
  dailyPoints: bigint("daily_points", { mode: 'number' }).notNull().default(0),
  weeklyPoints: bigint("weekly_points", { mode: 'number' }).notNull().default(0),
  monthlyPoints: bigint("monthly_points", { mode: 'number' }).notNull().default(0),
  lastDailyReset: timestamp("last_daily_reset").defaultNow(),
  lastWeeklyReset: timestamp("last_weekly_reset").defaultNow(),
  lastMonthlyReset: timestamp("last_monthly_reset").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Player stats - tracks each player's contribution to each country
export const playerStats = pgTable("player_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  countryId: varchar("country_id").notNull().references(() => countries.id, { onDelete: 'cascade' }),
  totalPoints: bigint("total_points", { mode: 'number' }).notNull().default(0),
  totalClicks: bigint("total_clicks", { mode: 'number' }).notNull().default(0),
  lastClickAt: timestamp("last_click_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.countryId),
  index("idx_player_stats_user").on(table.userId),
  index("idx_player_stats_country").on(table.countryId),
]);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  playerStats: many(playerStats),
}));

export const countriesRelations = relations(countries, ({ many }) => ({
  playerStats: many(playerStats),
}));

export const playerStatsRelations = relations(playerStats, ({ one }) => ({
  user: one(users, {
    fields: [playerStats.userId],
    references: [users.id],
  }),
  country: one(countries, {
    fields: [playerStats.countryId],
    references: [countries.id],
  }),
}));

// Zod schemas for validation
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const voteSchema = z.object({
  countryId: z.string().min(1),
});

export const rebirthSchema = z.object({
  confirm: z.boolean(),
});

export const acceptTermsSchema = z.object({
  accepted: z.boolean(),
});

// TypeScript types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Country = typeof countries.$inferSelect;
export type PlayerStats = typeof playerStats.$inferSelect;
export type VoteRequest = z.infer<typeof voteSchema>;
export type RebirthRequest = z.infer<typeof rebirthSchema>;
export type AcceptTermsRequest = z.infer<typeof acceptTermsSchema>;

// Helper types for API responses
export type CountryWithRank = Country & { rank: number };
export type PlayerLeaderboardEntry = {
  userId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  level: number;
  totalClicks: number;
  rebirthCount: number;
  rank: number;
};

export type VoteResponse = {
  success: boolean;
  xpGained: number;
  pointsAdded: number;
  newXp: number;
  newLevel: number;
  leveledUp: boolean;
  newTotalClicks: number;
};
