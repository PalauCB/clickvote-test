import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { RotateCcw, Award, Zap, MousePointer2, Trophy, AlertTriangle, ChevronLeft } from "lucide-react";
import { LevelBadge } from "@/components/LevelBadge";
import { StatsCard } from "@/components/StatsCard";
import { canRebirth, formatNumber, getXPMultiplier } from "@/lib/gameUtils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link } from "wouter";

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  // Rebirth mutation
  const rebirthMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/rebirth", { confirm: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "🎊 Rebirth Successful!",
        description: `You've been reborn at Level 1 with increased XP gain!`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to rebirth. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6 max-w-4xl">
          <Skeleton className="h-16 w-full mb-6" />
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  const canDoRebirth = canRebirth(user.level);
  const currentMultiplier = user.xpMultiplier;
  const nextMultiplier = getXPMultiplier(user.rebirthCount + 1);

  const getPlayerName = () => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    return user.email || 'Anonymous';
  };

  const getInitials = () => {
    const name = getPlayerName();
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 md:p-6 max-w-4xl">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24 mb-4 border-4 border-primary/20">
                  <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
                  <AvatarFallback className="text-2xl">{getInitials()}</AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold mb-1" data-testid="text-profile-name">{getPlayerName()}</h2>
                <p className="text-sm text-muted-foreground mb-3">{user.email}</p>
                <LevelBadge level={user.level} size="lg" />
              </div>

              <div className="pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Member Since</span>
                  <span className="font-medium">
                    {new Date(user.createdAt!).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Login</span>
                  <span className="font-medium">
                    {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats and Rebirth */}
          <div className="md:col-span-2 space-y-6">
            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              <StatsCard
                title="Total XP"
                value={user.xp}
                icon={Zap}
              />
              <StatsCard
                title="Total Clicks"
                value={user.totalClicks}
                icon={MousePointer2}
              />
              <StatsCard
                title="Current Level"
                value={user.level}
                icon={Trophy}
                formatValue={false}
              />
              <StatsCard
                title="Rebirths"
                value={user.rebirthCount}
                icon={RotateCcw}
                formatValue={false}
              />
            </div>

            {/* Rebirth Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-full bg-purple-500/10">
                    <RotateCcw className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-display">Rebirth System</CardTitle>
                    <CardDescription>
                      Reset your level for permanent XP bonuses
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {canDoRebirth ? (
                  <>
                    <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                      <div className="flex items-start gap-3">
                        <Award className="w-5 h-5 text-purple-500 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-purple-500 mb-1">Rebirth Available!</h4>
                          <p className="text-sm text-muted-foreground">
                            You've reached level 50 and can now rebirth to gain permanent bonuses.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold">What happens when you rebirth?</h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <span className="text-destructive">•</span>
                          <span>Your level resets to 1</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500">•</span>
                          <span>
                            XP multiplier increases from <strong>{currentMultiplier.toFixed(1)}x</strong> to <strong className="text-purple-500">{nextMultiplier.toFixed(1)}x</strong>
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500">•</span>
                          <span>You'll level up faster with the new multiplier</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500">•</span>
                          <span>Your total clicks and stats are preserved</span>
                        </li>
                      </ul>
                    </div>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          size="lg" 
                          className="w-full" 
                          variant="default"
                          disabled={rebirthMutation.isPending}
                          data-testid="button-rebirth"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Rebirth Now
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent data-testid="dialog-rebirth-confirm">
                        <AlertDialogHeader>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 rounded-full bg-purple-500/10">
                              <RotateCcw className="h-6 w-6 text-purple-500" />
                            </div>
                            <AlertDialogTitle className="text-xl">Confirm Rebirth</AlertDialogTitle>
                          </div>
                          <AlertDialogDescription className="text-base space-y-3">
                            <p>Are you sure you want to rebirth? This action cannot be undone.</p>
                            <div className="p-3 rounded-md bg-muted space-y-2">
                              <p className="text-sm font-medium text-foreground">Changes:</p>
                              <p className="text-sm text-destructive">- Level: {user.level} → 1</p>
                              <p className="text-sm text-green-600">+ XP Multiplier: {currentMultiplier.toFixed(1)}x → {nextMultiplier.toFixed(1)}x</p>
                            </div>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel data-testid="button-cancel-rebirth">Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => rebirthMutation.mutate()}
                            disabled={rebirthMutation.isPending}
                            data-testid="button-confirm-rebirth"
                          >
                            Confirm Rebirth
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <div className="p-3 rounded-full bg-muted w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <AlertTriangle className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h4 className="font-semibold mb-2">Rebirth Locked</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Reach level 50 to unlock the rebirth system
                    </p>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted">
                      <span className="text-sm font-medium">Current Level:</span>
                      <LevelBadge level={user.level} size="sm" />
                      <span className="text-sm text-muted-foreground">/ 50</span>
                    </div>
                  </div>
                )}

                {user.rebirthCount > 0 && (
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Current XP Multiplier</span>
                      <span className="font-bold font-display text-lg text-purple-500">
                        {currentMultiplier.toFixed(1)}x
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {user.rebirthCount} {user.rebirthCount === 1 ? 'rebirth' : 'rebirths'} completed
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
