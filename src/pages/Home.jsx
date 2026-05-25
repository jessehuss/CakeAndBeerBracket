import db from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Trophy, Users, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import LeaderboardTable from "@/components/bracket/LeaderboardTable";
import { useAuth } from "@/lib/AuthContext";

export default function Home() {
  const { isAuthenticated } = useAuth();

  const { data: brackets = [], isLoading } = useQuery({
    queryKey: ["brackets"],
    queryFn: () => db.entities.Bracket.filter({ status: "submitted" }, "-total_score"),
  });

  const { data: settings } = useQuery({
    queryKey: ["settings-public"],
    queryFn: () => db.entities.TournamentSettings.public(),
  });

  const submissionsOpen = settings?.submissions_open !== false;

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/90 to-primary p-8 md:p-12 text-primary-foreground">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm font-medium opacity-90">
              {submissionsOpen ? "Submissions Open" : "Submissions Closed"}
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-6xl tracking-wider mb-3">
            2026 CAKE & BEER
            <br />
            WORLD CUP BRACKET POOL
          </h1>
          <p className="text-lg opacity-80 mb-6 max-w-lg">
            Predict group winners, knockout round results, and the tournament champion. Compete against friends for bragging rights!
          </p>
          {submissionsOpen && (
            <Link to={isAuthenticated ? "/my-brackets" : "/login"}>
              <Button size="lg" variant="secondary" className="gap-2 font-semibold">
                {isAuthenticated ? "My Brackets" : "Sign in to play"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Users className="w-5 h-5 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{brackets.length}</p>
          <p className="text-xs text-muted-foreground">Brackets</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Trophy className="w-5 h-5 mx-auto mb-2 text-accent" />
          <p className="text-2xl font-bold">{brackets[0]?.total_score || 0}</p>
          <p className="text-xs text-muted-foreground">Top Score</p>
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl tracking-wider mb-4">LEADERBOARD</h2>
        {isLoading ? (
          <div className="space-y-2">
            {Array(5)
              .fill(0)
              .map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
          </div>
        ) : (
          <LeaderboardTable brackets={brackets} />
        )}
      </div>
    </div>
  );
}
