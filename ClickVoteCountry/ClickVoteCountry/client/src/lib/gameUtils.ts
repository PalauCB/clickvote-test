// Game balance and calculation utilities

// XP required for each level (exponential curve)
export function getXPForLevel(level: number): number {
  if (level <= 1) return 0;
  // Exponential formula: 100 * (1.15^(level-1))
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

// Get total XP required to reach a level
export function getTotalXPForLevel(level: number): number {
  let total = 0;
  for (let i = 2; i <= level; i++) {
    total += getXPForLevel(i);
  }
  return total;
}

// Calculate level from total XP
export function getLevelFromXP(xp: number): number {
  let level = 1;
  let totalXPNeeded = 0;
  
  while (totalXPNeeded + getXPForLevel(level + 1) <= xp) {
    totalXPNeeded += getXPForLevel(level + 1);
    level++;
  }
  
  return level;
}

// Get XP progress within current level (0-1)
export function getXPProgress(currentXP: number, level: number): number {
  const totalXPForPreviousLevel = getTotalXPForLevel(level);
  const xpInCurrentLevel = currentXP - totalXPForPreviousLevel;
  const xpNeededForNextLevel = getXPForLevel(level + 1);
  
  return xpNeededForNextLevel > 0 ? xpInCurrentLevel / xpNeededForNextLevel : 0;
}

// Points per click based on level
export function getPointsPerClick(level: number): number {
  // Linear scaling: 1 point at level 1, +1 every 10 levels
  return Math.floor(1 + (level - 1) / 10);
}

// XP multiplier from rebirths
export function getXPMultiplier(rebirthCount: number): number {
  // Base 1.0 + 0.1 per rebirth (10% per rebirth)
  return 1.0 + (rebirthCount * 0.1);
}

// Check if player can rebirth
export function canRebirth(level: number): boolean {
  return level >= 50;
}

// Calculate time remaining in session (milliseconds)
export function getSessionTimeRemaining(lastLoginAt: Date | string | null): number {
  if (!lastLoginAt) return 0;
  const lastLogin = typeof lastLoginAt === 'string' ? new Date(lastLoginAt) : lastLoginAt;
  const sessionDuration = 30 * 60 * 1000; // 30 minutes in milliseconds
  const elapsed = Date.now() - lastLogin.getTime();
  return Math.max(0, sessionDuration - elapsed);
}

// Format time in MM:SS
export function formatTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Format large numbers with commas
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

// Get level tier for visual styling
export function getLevelTier(level: number): 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' {
  if (level >= 100) return 'diamond';
  if (level >= 75) return 'platinum';
  if (level >= 50) return 'gold';
  if (level >= 25) return 'silver';
  return 'bronze';
}
