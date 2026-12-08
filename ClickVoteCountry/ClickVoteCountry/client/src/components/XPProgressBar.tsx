import { getXPForLevel, getXPProgress, getTotalXPForLevel, formatNumber } from "@/lib/gameUtils";
import { Progress } from "@/components/ui/progress";

interface XPProgressBarProps {
  currentXP: number;
  level: number;
  showNumbers?: boolean;
}

export function XPProgressBar({ currentXP, level, showNumbers = true }: XPProgressBarProps) {
  const progress = getXPProgress(currentXP, level);
  const totalXPForPreviousLevel = getTotalXPForLevel(level);
  const xpInCurrentLevel = currentXP - totalXPForPreviousLevel;
  const xpNeededForNextLevel = getXPForLevel(level + 1);

  return (
    <div className="space-y-2" data-testid="xp-progress-container">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">XP Progress</span>
        {showNumbers && (
          <span className="text-xs font-display font-semibold text-muted-foreground" data-testid="text-xp-progress">
            {formatNumber(xpInCurrentLevel)} / {formatNumber(xpNeededForNextLevel)}
          </span>
        )}
      </div>
      <Progress value={progress * 100} className="h-3" data-testid="progress-xp" />
      <p className="text-xs text-muted-foreground">
        {Math.round(progress * 100)}% to Level {level + 1}
      </p>
    </div>
  );
}
