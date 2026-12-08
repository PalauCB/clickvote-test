import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

interface SessionWarningModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SessionWarningModal({ open, onOpenChange }: SessionWarningModalProps) {
  const handleContinue = () => {
    onOpenChange(false);
    window.location.href = "/api/login";
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="modal-session-warning">
        <AlertDialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-full bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <AlertDialogTitle className="text-xl">Session Expiring Soon</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base">
            Your session will expire in less than 5 minutes due to anti-bot security measures. 
            You'll need to log in again to continue playing.
          </AlertDialogDescription>
          <div className="mt-4 p-4 rounded-md bg-muted">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Why?</strong> Players must re-authenticate every 30 minutes 
              to prevent automated bots from gaining unfair advantages.
            </p>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleContinue} data-testid="button-renew-session">
            Re-authenticate Now
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
