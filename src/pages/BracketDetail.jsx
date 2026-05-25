import db from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Trophy, Users, Swords } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GROUPS, GROUP_LETTERS, KNOCKOUT_ROUNDS } from "@/lib/worldCupData";

export default function BracketDetail() {
  const urlParams = new URLSearchParams(window.location.search.replace(/.*\/bracket\//, ""));
  const pathParts = window.location.pathname.split("/");
  const bracketId = pathParts[pathParts.length - 1];

  const { data: bracket, isLoading } = useQuery({
    queryKey: ["bracket", bracketId],
    queryFn: () => db.entities.Bracket.get(bracketId),
    enabled: !!bracketId,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!bracket) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Bracket not found</p>
        <Link to="/">
          <Button variant="outline" className="mt-4">Back to Leaderboard</Button>
        </Link>
      </div>
    );
  }

  const groupWinners = bracket.group_winners || {};
  const knockoutPicks = bracket.knockout_picks || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-3xl tracking-wider">{bracket.participant_name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge
              variant="outline"
              className={
                bracket.status === "submitted"
                  ? "bg-primary/10 text-primary border-primary/20"
                  : "bg-muted"
              }
            >
              {bracket.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Score: <span className="font-bold text-foreground">{bracket.total_score || 0} pts</span>
            </span>
          </div>
        </div>
      </div>

      {/* Champion */}
      {bracket.champion && (
        <div className="bg-accent/10 border border-accent/20 rounded-xl p-6 text-center">
          <Trophy className="w-8 h-8 mx-auto mb-2 text-accent" />
          <p className="text-sm text-muted-foreground mb-1">Champion Pick</p>
          <p className="font-display text-2xl tracking-wider">{bracket.champion}</p>
        </div>
      )}

      {/* Group Picks */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Swords className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl tracking-wider">GROUP STAGE PICKS</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {GROUP_LETTERS.map((letter) => {
            const picks = groupWinners[letter];
            return (
              <div key={letter} className="bg-card border border-border rounded-xl p-3 space-y-1">
                <Badge variant="outline" className="font-display tracking-wider">
                  Group {letter}
                </Badge>
                <div className="text-sm">
                  <p>🥇 {picks?.first || "—"}</p>
                  <p>🥈 {picks?.second || "—"}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Knockout Picks */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl tracking-wider">KNOCKOUT PICKS</h2>
        </div>
        <div className="space-y-4">
          {KNOCKOUT_ROUNDS.map((round) => {
            const picks = knockoutPicks[round.key] || [];
            if (picks.filter(Boolean).length === 0) return null;
            return (
              <div key={round.key}>
                <p className="text-sm font-medium text-muted-foreground mb-2">{round.label}</p>
                <div className="flex flex-wrap gap-2">
                  {picks.filter(Boolean).map((team, idx) => (
                    <Badge key={idx} variant="outline" className="bg-card py-1.5 px-3">
                      {team}
                    </Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}