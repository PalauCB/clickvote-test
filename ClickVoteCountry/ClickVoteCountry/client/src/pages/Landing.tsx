import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Target, Zap, Users, RotateCcw } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold font-display">ClickVote Country</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild data-testid="button-login">
              <a href="/api/login">Log In</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Zap className="w-4 h-4" />
            Compete for Your Country
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold font-display tracking-tight">
            Vote. Level Up.{" "}
            <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Dominate.
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join the ultimate country voting competition. Click to earn points for your favorite country, 
            level up your account, and compete with players worldwide.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Button size="lg" asChild className="text-lg h-14 px-8" data-testid="button-get-started">
              <a href="/api/login">
                Get Started Free
              </a>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            No credit card required • 250+ countries • Global leaderboards
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Click & Vote</h3>
              <p className="text-sm text-muted-foreground">
                Each click gives points to your chosen country. Simple, addictive, competitive.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Level Up</h3>
              <p className="text-sm text-muted-foreground">
                Gain XP with every click. Higher levels unlock more points per click.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                <RotateCcw className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Rebirth System</h3>
              <p className="text-sm text-muted-foreground">
                Reach level 50 to rebirth, reset your level, and gain permanent XP bonuses.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Global Competition</h3>
              <p className="text-sm text-muted-foreground">
                Track daily, weekly, and monthly gains. Search players. Climb the leaderboards.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16 bg-muted/30 rounded-lg">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-display text-center mb-12">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Sign Up & Choose Your Country</h3>
                <p className="text-muted-foreground">
                  Log in with your preferred method and select from 250+ countries and regions.
                </p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Click to Vote & Earn XP</h3>
                <p className="text-muted-foreground">
                  Every click adds points to your country and gives you XP to level up your account.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Level Up for More Power</h3>
                <p className="text-muted-foreground">
                  Higher levels mean more points per click. Reach level 50 to unlock rebirth bonuses.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Compete & Dominate</h3>
                <p className="text-muted-foreground">
                  Watch your country climb the global leaderboards. Track daily, weekly, and monthly progress.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold font-display">
            Ready to Represent Your Country?
          </h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of players competing for global dominance
          </p>
          <Button size="lg" asChild className="text-lg h-14 px-8">
            <a href="/api/login">
              Start Playing Now
            </a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>ClickVote Country - Compete for Your Country</p>
        </div>
      </footer>
    </div>
  );
}
