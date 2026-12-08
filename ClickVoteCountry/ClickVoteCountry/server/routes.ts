import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { voteSchema, rebirthSchema, acceptTermsSchema, type VoteResponse } from "@shared/schema";

// Rate limiting store (in-memory for simplicity, could use Redis for production)
const voteCooldowns = new Map<string, number>();
const VOTE_COOLDOWN_MS = 500; // 500ms between votes to prevent spam

// Helper to get XP for a level
function getXPForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

// Helper to calculate level from XP
function calculateLevel(xp: number): number {
  let level = 1;
  let totalXPNeeded = 0;
  
  while (totalXPNeeded + getXPForLevel(level + 1) <= xp) {
    totalXPNeeded += getXPForLevel(level + 1);
    level++;
  }
  
  return level;
}

// Helper to get points per click based on level
function getPointsPerClick(level: number): number {
  return Math.floor(1 + (level - 1) / 10);
}

// Check if user is rate limited
function isRateLimited(userId: string): boolean {
  const lastVote = voteCooldowns.get(userId);
  if (!lastVote) return false;
  
  const now = Date.now();
  if (now - lastVote < VOTE_COOLDOWN_MS) {
    return true;
  }
  
  return false;
}

// Record vote time for rate limiting
function recordVoteTime(userId: string): void {
  voteCooldowns.set(userId, Date.now());
  
  // Clean up old entries periodically (every 1000 votes)
  if (voteCooldowns.size > 1000) {
    const now = Date.now();
    for (const [id, time] of voteCooldowns.entries()) {
      if (now - time > 60000) { // Remove entries older than 1 minute
        voteCooldowns.delete(id);
      }
    }
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Accept terms endpoint
  app.post('/api/accept-terms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = acceptTermsSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ message: "Invalid request", errors: result.error.issues });
      }

      if (!result.data.accepted) {
        return res.status(400).json({ message: "You must accept the terms to continue" });
      }

      await storage.acceptTerms(userId);
      const user = await storage.getUser(userId);
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error accepting terms:", error);
      res.status(500).json({ message: "Failed to accept terms" });
    }
  });

  // Vote endpoint with rate limiting
  app.post('/api/vote', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Rate limiting check
      if (isRateLimited(userId)) {
        return res.status(429).json({ message: "Please wait before voting again" });
      }
      
      const result = voteSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ message: "Invalid request", errors: result.error.issues });
      }

      const { countryId } = result.data;

      // Get user and country
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Validate terms acceptance
      if (!user.acceptedTerms) {
        return res.status(403).json({ message: "You must accept the terms before voting" });
      }

      // Validate session timeout (30 minutes)
      if (user.lastLoginAt) {
        const sessionAge = Date.now() - new Date(user.lastLoginAt).getTime();
        const maxSessionAge = 30 * 60 * 1000; // 30 minutes
        if (sessionAge > maxSessionAge) {
          return res.status(401).json({ message: "Session expired. Please log in again." });
        }
      }

      const country = await storage.getCountry(countryId);
      if (!country) {
        return res.status(404).json({ message: "Country not found" });
      }

      // Calculate points and XP based on current level and multiplier
      const pointsPerClick = getPointsPerClick(user.level);
      const baseXP = 1;
      const xpGained = Math.floor(baseXP * user.xpMultiplier);
      
      // Record the vote time for rate limiting
      recordVoteTime(userId);
      
      // Record the vote in database
      await storage.recordVote(userId, countryId, pointsPerClick, xpGained);

      // Get updated user to check for level up
      const updatedUser = await storage.getUser(userId);
      if (!updatedUser) {
        return res.status(500).json({ message: "Failed to get updated user" });
      }

      const leveledUp = updatedUser.level > user.level;

      const response: VoteResponse = {
        success: true,
        xpGained,
        pointsAdded: pointsPerClick,
        newXp: updatedUser.xp,
        newLevel: updatedUser.level,
        leveledUp,
        newTotalClicks: updatedUser.totalClicks,
      };

      res.json(response);
    } catch (error) {
      console.error("Error voting:", error);
      res.status(500).json({ message: "Failed to record vote" });
    }
  });

  // Get country details
  app.get('/api/countries/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const country = await storage.getCountry(id);
      
      if (!country) {
        return res.status(404).json({ message: "Country not found" });
      }

      res.json(country);
    } catch (error) {
      console.error("Error fetching country:", error);
      res.status(500).json({ message: "Failed to fetch country" });
    }
  });

  // Country leaderboard
  app.get('/api/leaderboard/countries/:period?', async (req, res) => {
    try {
      const period = (req.params.period || "all") as "all" | "daily" | "weekly" | "monthly";
      
      if (!["all", "daily", "weekly", "monthly"].includes(period)) {
        return res.status(400).json({ message: "Invalid period. Must be all, daily, weekly, or monthly" });
      }

      const leaderboard = await storage.getCountryLeaderboard(period);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching country leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch country leaderboard" });
    }
  });

  // Player leaderboard
  app.get('/api/leaderboard/players', async (req, res) => {
    try {
      const leaderboard = await storage.getPlayerLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching player leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch player leaderboard" });
    }
  });

  // Rebirth endpoint with validation
  app.post('/api/rebirth', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = rebirthSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ message: "Invalid request", errors: result.error.issues });
      }

      if (!result.data.confirm) {
        return res.status(400).json({ message: "You must confirm rebirth" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Validate level requirement
      if (user.level < 50) {
        return res.status(400).json({ 
          message: `You must reach level 50 to rebirth. Current level: ${user.level}` 
        });
      }

      // Validate terms acceptance
      if (!user.acceptedTerms) {
        return res.status(403).json({ message: "You must accept the terms before rebirthing" });
      }

      const updatedUser = await storage.rebirth(userId);
      res.json({ success: true, user: updatedUser });
    } catch (error) {
      console.error("Error rebirthing:", error);
      res.status(500).json({ message: "Failed to rebirth" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
