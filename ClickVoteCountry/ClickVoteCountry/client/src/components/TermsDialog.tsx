import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldAlert } from "lucide-react";

interface TermsDialogProps {
  open: boolean;
  onAccept: () => void;
}

export function TermsDialog({ open, onAccept }: TermsDialogProps) {
  const [agreed, setAgreed] = useState(false);

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-2xl" data-testid="dialog-terms">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-full bg-primary/10">
              <ShieldAlert className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-xl">Terms of Service & Fair Play</DialogTitle>
          </div>
          <DialogDescription>
            Please read and accept our terms before playing ClickVote Country
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[300px] rounded-md border p-4">
          <div className="space-y-4 text-sm">
            <section>
              <h3 className="font-semibold text-foreground mb-2">1. Account Management</h3>
              <p className="text-muted-foreground">
                By joining ClickVote Country, you agree that the administrators have the right to 
                ban or delete your account for any reason, including but not limited to violation 
                of these terms, suspicious activity, or disruptive behavior.
              </p>
            </section>

            <section>
              <h3 className="font-semibold text-foreground mb-2">2. Prohibited Activities</h3>
              <p className="text-muted-foreground mb-2">You agree that you will NOT:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Use bots, scripts, or automated tools to gain an advantage</li>
                <li>Attempt to hack, exploit, or manipulate the game systems</li>
                <li>Create multiple accounts to circumvent game mechanics</li>
                <li>Engage in any form of cheating or unfair play</li>
              </ul>
            </section>

            <section>
              <h3 className="font-semibold text-foreground mb-2">3. Security Warning</h3>
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-destructive font-medium mb-1">⚠️ Important Security Notice</p>
                <p className="text-sm text-muted-foreground">
                  Do NOT use passwords you already use on other sites. In the unlikely event of 
                  a security breach, using unique passwords prevents compromise of your other accounts.
                </p>
              </div>
            </section>

            <section>
              <h3 className="font-semibold text-foreground mb-2">4. Session Requirements</h3>
              <p className="text-muted-foreground">
                You must re-authenticate every 30 minutes. This is a required anti-bot measure 
                to ensure fair play for all participants.
              </p>
            </section>

            <section>
              <h3 className="font-semibold text-foreground mb-2">5. Fair Play Commitment</h3>
              <p className="text-muted-foreground">
                ClickVote Country is designed to be a fun, competitive experience. By accepting 
                these terms, you commit to playing fairly and respecting other players.
              </p>
            </section>
          </div>
        </ScrollArea>

        <div className="flex items-center space-x-2 mt-4">
          <Checkbox
            id="terms"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked as boolean)}
            data-testid="checkbox-accept-terms"
          />
          <label
            htmlFor="terms"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I have read and agree to the Terms of Service and Fair Play rules
          </label>
        </div>

        <DialogFooter>
          <Button
            onClick={onAccept}
            disabled={!agreed}
            className="w-full"
            data-testid="button-confirm-terms"
          >
            Accept and Start Playing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
