import { Button } from "@/components/ui/button";
import { MousePointer2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

interface VoteButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  pointsPerClick: number;
}

export function VoteButton({ onClick, disabled, loading, pointsPerClick }: VoteButtonProps) {
  const [clickCount, setClickCount] = useState(0);

  const handleClick = () => {
    setClickCount(prev => prev + 1);
    onClick();
  };

  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        key={clickCount}
        initial={{ scale: 1 }}
        animate={{ scale: [1, 0.95, 1] }}
        transition={{ duration: 0.2 }}
      >
        <Button
          size="lg"
          onClick={handleClick}
          disabled={disabled || loading}
          className="h-24 w-full max-w-md text-xl font-bold font-display shadow-lg relative overflow-visible"
          data-testid="button-vote"
        >
          {loading ? (
            <>
              <Loader2 className="w-6 h-6 mr-2 animate-spin" />
              Voting...
            </>
          ) : (
            <>
              <MousePointer2 className="w-6 h-6 mr-2" />
              VOTE (+{pointsPerClick} {pointsPerClick === 1 ? 'point' : 'points'})
            </>
          )}
        </Button>
      </motion.div>
    </div>
  );
}
