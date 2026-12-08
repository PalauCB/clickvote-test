import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award, Search } from "lucide-react";
import { formatNumber } from "@/lib/gameUtils";
import type { CountryWithRank } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

type TimePeriod = "all" | "daily" | "weekly" | "monthly";

export default function CountryLeaderboard() {
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<TimePeriod>("all");

  const { data: countries, isLoading } = useQuery<CountryWithRank[]>({
    queryKey: ["/api/leaderboard/countries", period],
  });

  const filteredCountries = countries?.filter(country =>
    country.name.toLowerCase().includes(search.toLowerCase()) ||
    country.id.toLowerCase().includes(search.toLowerCase())
  );

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />;
    return null;
  };

  const getRankStyles = (rank: number) => {
    if (rank === 1) return "bg-yellow-500/10 border-yellow-500/30";
    if (rank === 2) return "bg-slate-500/10 border-slate-500/30";
    if (rank === 3) return "bg-amber-600/10 border-amber-600/30";
    return "";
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

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-display flex items-center gap-2">
              <Trophy className="w-8 h-8 text-primary" />
              Country Leaderboard
            </CardTitle>
            <p className="text-muted-foreground">
              See which countries are dominating the global competition
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search countries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="input-search-countries"
              />
            </div>

            {/* Time Period Tabs */}
            <Tabs value={period} onValueChange={(v) => setPeriod(v as TimePeriod)}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all" data-testid="tab-all-time">All Time</TabsTrigger>
                <TabsTrigger value="daily" data-testid="tab-daily">Daily</TabsTrigger>
                <TabsTrigger value="weekly" data-testid="tab-weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly" data-testid="tab-monthly">Monthly</TabsTrigger>
              </TabsList>

              <TabsContent value={period} className="space-y-2 mt-6">
                {isLoading ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))
                ) : filteredCountries && filteredCountries.length > 0 ? (
                  filteredCountries.map((country) => (
                    <div
                      key={country.id}
                      className={`flex items-center justify-between p-4 rounded-lg border hover-elevate ${getRankStyles(country.rank)}`}
                      data-testid={`country-rank-${country.rank}`}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="flex items-center justify-center w-8 text-center">
                          {getRankIcon(country.rank) || (
                            <span className="font-bold font-display text-muted-foreground">
                              {country.rank}
                            </span>
                          )}
                        </div>
                        <span className="text-3xl flex-shrink-0" aria-hidden="true">
                          {country.flag}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate" data-testid={`text-country-name-${country.id}`}>
                            {country.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {country.id}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold font-display" data-testid={`text-country-points-${country.id}`}>
                          {formatNumber(
                            period === "all" ? country.totalPoints :
                            period === "daily" ? country.dailyPoints :
                            period === "weekly" ? country.weeklyPoints :
                            country.monthlyPoints
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">points</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      {search ? `No countries found matching "${search}"` : "No data available"}
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
