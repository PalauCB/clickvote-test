import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Search, Trophy, Medal, Award } from "lucide-react";
import { formatNumber } from "@/lib/gameUtils";
import { LevelBadge } from "@/components/LevelBadge";
import type { PlayerLeaderboardEntry } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function PlayerLeaderboard() {
  const [search, setSearch] = useState("");
  const { user: currentUser } = useAuth();

  const { data: players, isLoading } = useQuery<PlayerLeaderboardEntry[]>({
    queryKey: ["/api/leaderboard/players"],
  });

  const filteredPlayers = players?.filter(player => {
    const name = `${player.firstName || ''} ${player.lastName || ''}`.toLowerCase();
    const email = (player.email || '').toLowerCase();
    return name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
  });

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

  const getPlayerName = (player: PlayerLeaderboardEntry) => {
    if (player.firstName || player.lastName) {
      return `${player.firstName || ''} ${player.lastName || ''}`.trim();
    }
    return player.email || 'Anonymous';
  };

  const getInitials = (player: PlayerLeaderboardEntry) => {
    const name = getPlayerName(player);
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

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-display flex items-center gap-2">
              <Users className="w-8 h-8 text-primary" />
              Player Leaderboard
            </CardTitle>
            <p className="text-muted-foreground">
              Top players ranked by total clicks and contributions
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search players..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="input-search-players"
              />
            </div>

            {/* Player List */}
            <div className="space-y-2">
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))
              ) : filteredPlayers && filteredPlayers.length > 0 ? (
                filteredPlayers.map((player) => {
                  const isCurrentUser = currentUser?.id === player.userId;
                  return (
                    <div
                      key={player.userId}
                      className={`flex items-center justify-between p-4 rounded-lg border hover-elevate ${getRankStyles(player.rank)} ${isCurrentUser ? 'ring-2 ring-primary' : ''}`}
                      data-testid={`player-rank-${player.rank}`}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="flex items-center justify-center w-8 text-center">
                          {getRankIcon(player.rank) || (
                            <span className="font-bold font-display text-muted-foreground">
                              {player.rank}
                            </span>
                          )}
                        </div>
                        
                        <Avatar className="h-10 w-10 border-2">
                          <AvatarImage src={player.profileImageUrl || undefined} className="object-cover" />
                          <AvatarFallback>{getInitials(player)}</AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold truncate" data-testid={`text-player-name-${player.rank}`}>
                              {getPlayerName(player)}
                            </h3>
                            {isCurrentUser && (
                              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
                                You
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <LevelBadge level={player.level} size="sm" showIcon={false} />
                            {player.rebirthCount > 0 && (
                              <span className="text-xs text-muted-foreground">
                                {player.rebirthCount} {player.rebirthCount === 1 ? 'rebirth' : 'rebirths'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-bold font-display" data-testid={`text-player-clicks-${player.rank}`}>
                          {formatNumber(player.totalClicks)}
                        </div>
                        <div className="text-xs text-muted-foreground">clicks</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {search ? `No players found matching "${search}"` : "No players yet"}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
