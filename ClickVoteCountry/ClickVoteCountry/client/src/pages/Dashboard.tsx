import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SessionTimer } from "@/components/SessionTimer";
import { LevelBadge } from "@/components/LevelBadge";
import { XPProgressBar } from "@/components/XPProgressBar";
import { StatsCard } from "@/components/StatsCard";
import { CountrySelector } from "@/components/CountrySelector";
import { VoteButton } from "@/components/VoteButton";
import { SessionWarningModal } from "@/components/SessionWarningModal";
import { TermsDialog } from "@/components/TermsDialog";
import { Trophy, MousePointer2, Zap, RotateCcw, LogOut, Menu, ChartBar, Users } from "lucide-react";
import { getPointsPerClick, formatNumber } from "@/lib/gameUtils";
import type { Country, VoteResponse } from "@shared/schema";
import type { CountryData } from "@/lib/countries";
import { Link } from "wouter";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [showCountrySelector, setShowCountrySelector] = useState(false);
  const [showSessionWarning, setShowSessionWarning] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check if terms accepted
  useEffect(() => {
    if (user && !user.acceptedTerms) {
      setShowTerms(true);
    }
  }, [user]);

  // Accept terms mutation
  const acceptTermsMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/accept-terms", { accepted: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setShowTerms(false);
      toast({
        title: "Welcome to ClickVote Country!",
        description: "Select your country and start voting",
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
        description: "Failed to accept terms. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Fetch selected country details
  const { data: countryData } = useQuery<Country>({
    queryKey: ["/api/countries", selectedCountry?.id],
    enabled: !!selectedCountry,
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCountry) throw new Error("No country selected");
      const result = await apiRequest("POST", "/api/vote", { countryId: selectedCountry.id });
      return result as VoteResponse;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/countries", selectedCountry?.id] });
      
      if (data.leveledUp) {
        toast({
          title: "🎉 Level Up!",
          description: `You reached level ${data.newLevel}! Points per click: ${getPointsPerClick(data.newLevel)}`,
        });
      }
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
        description: error.message || "Failed to vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <Skeleton className="h-16 w-full mb-6" />
          <div className="grid lg:grid-cols-3 gap-6">
            <Skeleton className="h-96 lg:col-span-2" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  const pointsPerClick = getPointsPerClick(user.level);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-primary" />
            <h1 className="text-lg md:text-xl font-bold font-display hidden sm:block">ClickVote Country</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="link-dashboard">
                <MousePointer2 className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Link href="/leaderboard/countries">
              <Button variant="ghost" size="sm" data-testid="link-country-leaderboard">
                <ChartBar className="w-4 h-4 mr-2" />
                Countries
              </Button>
            </Link>
            <Link href="/leaderboard/players">
              <Button variant="ghost" size="sm" data-testid="link-player-leaderboard">
                <Users className="w-4 h-4 mr-2" />
                Players
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost" size="sm" data-testid="link-profile">
                <RotateCcw className="w-4 h-4 mr-2" />
                Profile
              </Button>
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <SessionTimer 
              lastLoginAt={user.lastLoginAt} 
              onWarning={() => setShowSessionWarning(true)}
            />
            <LevelBadge level={user.level} size="sm" />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="hidden md:flex"
              data-testid="button-logout"
            >
              <a href="/api/logout">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </a>
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t p-4 space-y-2">
            <Link href="/">
              <Button variant="ghost" className="w-full justify-start" onClick={() => setMobileMenuOpen(false)}>
                <MousePointer2 className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Link href="/leaderboard/countries">
              <Button variant="ghost" className="w-full justify-start" onClick={() => setMobileMenuOpen(false)}>
                <ChartBar className="w-4 h-4 mr-2" />
                Countries
              </Button>
            </Link>
            <Link href="/leaderboard/players">
              <Button variant="ghost" className="w-full justify-start" onClick={() => setMobileMenuOpen(false)}>
                <Users className="w-4 h-4 mr-2" />
                Players
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost" className="w-full justify-start" onClick={() => setMobileMenuOpen(false)}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Profile
              </Button>
            </Link>
            <Button variant="ghost" asChild className="w-full justify-start">
              <a href="/api/logout">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </a>
            </Button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="container mx-auto p-4 md:p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Selected Country Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-display">Your Country</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {selectedCountry ? (
                  <>
                    <div className="flex items-center justify-between p-6 rounded-lg bg-muted/50 border">
                      <div className="flex items-center gap-4">
                        <span className="text-6xl" aria-hidden="true">{selectedCountry.flag}</span>
                        <div>
                          <h3 className="text-2xl font-bold font-display" data-testid="text-selected-country-name">
                            {selectedCountry.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Total: {formatNumber(countryData?.totalPoints || 0)} points
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setShowCountrySelector(true)}
                        data-testid="button-change-country"
                      >
                        Change
                      </Button>
                    </div>

                    <VoteButton
                      onClick={() => voteMutation.mutate()}
                      loading={voteMutation.isPending}
                      pointsPerClick={pointsPerClick}
                    />
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Select Your Country</h3>
                    <p className="text-muted-foreground mb-6">
                      Choose a country to start voting and earning points
                    </p>
                    <Button onClick={() => setShowCountrySelector(true)} data-testid="button-select-country">
                      Choose Country
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              <StatsCard
                title="Total Clicks"
                value={user.totalClicks}
                icon={MousePointer2}
              />
              <StatsCard
                title="Rebirth Count"
                value={user.rebirthCount}
                icon={RotateCcw}
              />
            </div>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Level</span>
                    <LevelBadge level={user.level} size="md" />
                  </div>
                </div>

                <XPProgressBar currentXP={user.xp} level={user.level} />

                <div className="pt-4 border-t space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Points per Click</span>
                    <span className="font-bold font-display text-primary">+{pointsPerClick}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">XP Multiplier</span>
                    <span className="font-bold font-display text-primary">
                      {user.xpMultiplier.toFixed(1)}x
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="font-bold font-display">{formatNumber(user.xp)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Modals */}
      <CountrySelector
        open={showCountrySelector}
        onOpenChange={setShowCountrySelector}
        onSelect={setSelectedCountry}
        selectedCountryId={selectedCountry?.id}
      />
      <SessionWarningModal
        open={showSessionWarning}
        onOpenChange={setShowSessionWarning}
      />
      <TermsDialog
        open={showTerms}
        onAccept={() => acceptTermsMutation.mutate()}
      />
    </div>
  );
}
