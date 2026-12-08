import { useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import CountryLeaderboard from "@/pages/CountryLeaderboard";
import PlayerLeaderboard from "@/pages/PlayerLeaderboard";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  // Refetch auth when navigating to the root after potential login
  useEffect(() => {
    if (location === "/" && !isAuthenticated && !isLoading) {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    }
  }, [location, isAuthenticated, isLoading]);

  // Always render both public and private routes, but redirect if needed
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="*">
            {() => {
              // Redirect to landing if trying to access protected routes
              window.location.href = "/";
              return null;
            }}
          </Route>
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/leaderboard/countries" component={CountryLeaderboard} />
          <Route path="/leaderboard/players" component={PlayerLeaderboard} />
          <Route path="/profile" component={Profile} />
          <Route component={NotFound} />
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
