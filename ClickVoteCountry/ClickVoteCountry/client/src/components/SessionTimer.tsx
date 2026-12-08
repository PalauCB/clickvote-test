import { useEffect, useState } from "react";
import { getSessionTimeRemaining, formatTime } from "@/lib/gameUtils";
import { Clock, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SessionTimerProps {
  lastLoginAt: Date | string | null;
  onWarning?: () => void;
}

export function SessionTimer({ lastLoginAt, onWarning }: SessionTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [hasWarned, setHasWarned] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const remaining = getSessionTimeRemaining(lastLoginAt);
      setTimeRemaining(remaining);

      // Trigger warning at 5 minutes (300000 ms)
      if (remaining <= 300000 && remaining > 0 && !hasWarned && onWarning) {
        setHasWarned(true);
        onWarning();
      }

      // Reset warning flag if session is renewed
      if (remaining > 300000) {
        setHasWarned(false);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [lastLoginAt, hasWarned, onWarning]);

  const isWarning = timeRemaining <= 300000 && timeRemaining > 0;
  const isExpired = timeRemaining === 0;

  if (isExpired) {
    return (
      <Badge variant="destructive" className="font-display" data-testid="badge-session-expired">
        <AlertTriangle className="w-3 h-3 mr-1" />
        Session Expired
      </Badge>
    );
  }

  return (
    <Badge 
      variant={isWarning ? "destructive" : "secondary"} 
      className="font-display"
      data-testid="badge-session-timer"
    >
      <Clock className="w-3 h-3 mr-1" />
      {formatTime(timeRemaining)}
    </Badge>
  );
}
