import {
  users,
  countries,
  playerStats,
  type User,
  type UpsertUser,
  type Country,
  type PlayerStats,
  type CountryWithRank,
  type PlayerLeaderboardEntry,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateLastLogin(userId: string): Promise<void>;
  acceptTerms(userId: string): Promise<void>;
  
  // Country operations
  getCountry(id: string): Promise<Country | undefined>;
  getAllCountries(): Promise<Country[]>;
  getCountryLeaderboard(period: "all" | "daily" | "weekly" | "monthly"): Promise<CountryWithRank[]>;
  
  // Voting operations
  recordVote(userId: string, countryId: string, points: number, xpGained: number): Promise<void>;
  
  // Player stats operations
  getPlayerStats(userId: string, countryId: string): Promise<PlayerStats | undefined>;
  getPlayerLeaderboard(): Promise<PlayerLeaderboardEntry[]>;
  
  // Rebirth operations
  rebirth(userId: string): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateLastLogin(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, userId));
  }

  async acceptTerms(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ acceptedTerms: new Date() })
      .where(eq(users.id, userId));
  }

  // Country operations
  async getCountry(id: string): Promise<Country | undefined> {
    const [country] = await db.select().from(countries).where(eq(countries.id, id));
    return country;
  }

  async getAllCountries(): Promise<Country[]> {
    return await db.select().from(countries);
  }

  async getCountryLeaderboard(period: "all" | "daily" | "weekly" | "monthly"): Promise<CountryWithRank[]> {
    const pointsColumn = 
      period === "daily" ? countries.dailyPoints :
      period === "weekly" ? countries.weeklyPoints :
      period === "monthly" ? countries.monthlyPoints :
      countries.totalPoints;

    const results = await db
      .select({
        id: countries.id,
        name: countries.name,
        flag: countries.flag,
        totalPoints: countries.totalPoints,
        dailyPoints: countries.dailyPoints,
        weeklyPoints: countries.weeklyPoints,
        monthlyPoints: countries.monthlyPoints,
        lastDailyReset: countries.lastDailyReset,
        lastWeeklyReset: countries.lastWeeklyReset,
        lastMonthlyReset: countries.lastMonthlyReset,
        createdAt: countries.createdAt,
        rank: sql<number>`row_number() over (order by ${pointsColumn} desc)`.as('rank'),
      })
      .from(countries)
      .orderBy(desc(pointsColumn));

    return results;
  }

  // Helper: Check if time period needs reset
  private needsReset(lastReset: Date | null, periodType: 'daily' | 'weekly' | 'monthly'): boolean {
    if (!lastReset) return true;
    
    const now = new Date();
    const last = new Date(lastReset);
    
    if (periodType === 'daily') {
      // Reset if it's a different day
      return now.getDate() !== last.getDate() || 
             now.getMonth() !== last.getMonth() || 
             now.getFullYear() !== last.getFullYear();
    } else if (periodType === 'weekly') {
      // Reset if more than 7 days have passed
      const daysDiff = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff >= 7;
    } else if (periodType === 'monthly') {
      // Reset if it's a different month
      return now.getMonth() !== last.getMonth() || 
             now.getFullYear() !== last.getFullYear();
    }
    
    return false;
  }

  // Voting operations with automatic time-period resets
  async recordVote(userId: string, countryId: string, points: number, xpGained: number): Promise<void> {
    await db.transaction(async (tx) => {
      // Get current country data to check reset times
      const [country] = await tx.select().from(countries).where(eq(countries.id, countryId));
      if (!country) {
        throw new Error("Country not found");
      }

      // Determine what needs to be reset
      const resetDaily = this.needsReset(country.lastDailyReset, 'daily');
      const resetWeekly = this.needsReset(country.lastWeeklyReset, 'weekly');
      const resetMonthly = this.needsReset(country.lastMonthlyReset, 'monthly');

      const now = new Date();
      
      // Update country points with conditional resets
      await tx
        .update(countries)
        .set({
          totalPoints: sql`${countries.totalPoints} + ${points}`,
          dailyPoints: resetDaily ? points : sql`${countries.dailyPoints} + ${points}`,
          weeklyPoints: resetWeekly ? points : sql`${countries.weeklyPoints} + ${points}`,
          monthlyPoints: resetMonthly ? points : sql`${countries.monthlyPoints} + ${points}`,
          lastDailyReset: resetDaily ? now : countries.lastDailyReset,
          lastWeeklyReset: resetWeekly ? now : countries.lastWeeklyReset,
          lastMonthlyReset: resetMonthly ? now : countries.lastMonthlyReset,
        })
        .where(eq(countries.id, countryId));

      // Update player stats for this country
      const [existingStats] = await tx
        .select()
        .from(playerStats)
        .where(and(
          eq(playerStats.userId, userId),
          eq(playerStats.countryId, countryId)
        ));

      if (existingStats) {
        await tx
          .update(playerStats)
          .set({
            totalPoints: sql`${playerStats.totalPoints} + ${points}`,
            totalClicks: sql`${playerStats.totalClicks} + 1`,
            lastClickAt: new Date(),
            updatedAt: new Date(),
          })
          .where(and(
            eq(playerStats.userId, userId),
            eq(playerStats.countryId, countryId)
          ));
      } else {
        await tx.insert(playerStats).values({
          userId,
          countryId,
          totalPoints: points,
          totalClicks: 1,
          lastClickAt: new Date(),
        });
      }

      // Update user stats
      const [user] = await tx.select().from(users).where(eq(users.id, userId));
      if (user) {
        const newXP = user.xp + xpGained;
        const newLevel = this.calculateLevel(newXP);
        
        await tx
          .update(users)
          .set({
            xp: newXP,
            level: newLevel,
            totalClicks: sql`${users.totalClicks} + 1`,
            lastClickAt: new Date(),
          })
          .where(eq(users.id, userId));
      }
    });
  }

  // Helper: Calculate level from XP
  private calculateLevel(xp: number): number {
    let level = 1;
    let totalXPNeeded = 0;
    
    while (totalXPNeeded + this.getXPForLevel(level + 1) <= xp) {
      totalXPNeeded += this.getXPForLevel(level + 1);
      level++;
    }
    
    return level;
  }

  // Helper: Get XP required for a level
  private getXPForLevel(level: number): number {
    if (level <= 1) return 0;
    return Math.floor(100 * Math.pow(1.15, level - 1));
  }

  // Player stats operations
  async getPlayerStats(userId: string, countryId: string): Promise<PlayerStats | undefined> {
    const [stats] = await db
      .select()
      .from(playerStats)
      .where(and(
        eq(playerStats.userId, userId),
        eq(playerStats.countryId, countryId)
      ));
    return stats;
  }

  async getPlayerLeaderboard(): Promise<PlayerLeaderboardEntry[]> {
    const results = await db
      .select({
        userId: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        level: users.level,
        totalClicks: users.totalClicks,
        rebirthCount: users.rebirthCount,
        rank: sql<number>`row_number() over (order by ${users.totalClicks} desc)`.as('rank'),
      })
      .from(users)
      .where(sql`${users.totalClicks} > 0`)
      .orderBy(desc(users.totalClicks))
      .limit(100);

    return results;
  }

  // Rebirth operations
  async rebirth(userId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        level: 1,
        xp: 0,
        rebirthCount: sql`${users.rebirthCount} + 1`,
        xpMultiplier: sql`${users.xpMultiplier} + 0.1`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }
}

export const storage = new DatabaseStorage();
