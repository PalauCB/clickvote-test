import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { formatNumber } from "@/lib/gameUtils";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  formatValue?: boolean;
}

export function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  subtitle, 
  trend,
  formatValue = true 
}: StatsCardProps) {
  const displayValue = typeof value === 'number' && formatValue ? formatNumber(value) : value;
  
  const trendColors = {
    up: "text-green-500",
    down: "text-red-500",
    neutral: "text-muted-foreground",
  };

  return (
    <Card data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-display tracking-tight" data-testid={`text-stat-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {displayValue}
        </div>
        {subtitle && (
          <p className={`text-xs mt-1 ${trend ? trendColors[trend] : 'text-muted-foreground'}`}>
            {subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
