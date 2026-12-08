import { getLevelTier } from "@/lib/gameUtils";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

interface LevelBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

export function LevelBadge({ level, size = "md", showIcon = true }: LevelBadgeProps) {
  const tier = getLevelTier(level);
  
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  const tierColors = {
    bronze: "bg-amber-700/20 text-amber-300 border-amber-700/30",
    silver: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    gold: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    platinum: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    diamond: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  };

  return (
    <Badge
      className={`${sizeClasses[size]} ${tierColors[tier]} border font-display font-bold tracking-tight`}
      data-testid={`badge-level-${level}`}
    >
      {showIcon && <Trophy className="w-3 h-3 mr-1" />}
      LVL {level}
    </Badge>
  );
}
