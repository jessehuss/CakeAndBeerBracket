import { Trophy, Medal, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const RANK_ICONS = {
  1: { icon: Trophy, className: "text-yellow-500" },
  2: { icon: Medal, className: "text-gray-400" },
  3: { icon: Award, className: "text-amber-600" },
};

export default function LeaderboardTable({ brackets }) {
  const sorted = [...brackets].sort((a, b) => (b.total_score || 0) - (a.total_score || 0));

  if (sorted.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <Trophy className="w-12 h-12 mx-auto text-muted-foreground/30" />
        <p className="text-muted-foreground">No brackets submitted yet</p>
        <p className="text-sm text-muted-foreground/70">Be the first to create a bracket!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sorted.map((bracket, index) => {
        const rank = index + 1;
        const RankIcon = RANK_ICONS[rank]?.icon;
        const rankClass = RANK_ICONS[rank]?.className;

        return (
          <Link
            key={bracket.id}
            to={`/bracket/${bracket.id}`}
            className="block"
          >
            <div className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-all hover:shadow-md ${
              rank === 1 ? "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800/30" :
              rank === 2 ? "bg-gray-50 border-gray-200 dark:bg-gray-950/20 dark:border-gray-800/30" :
              rank === 3 ? "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800/30" :
              "bg-card border-border hover:border-primary/20"
            }`}>
              {/* Rank */}
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-muted flex-shrink-0">
                {RankIcon ? (
                  <RankIcon className={`w-5 h-5 ${rankClass}`} />
                ) : (
                  <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
                )}
              </div>

              {/* Name & Champion */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{bracket.bracket_title || bracket.participant_name || "Anonymous"}</p>
                {bracket.champion && (
                  <p className="text-xs text-muted-foreground">
                    Champion pick: <span className="font-medium text-foreground">{bracket.champion}</span>
                  </p>
                )}
              </div>

              {/* Score */}
              <div className="text-right flex-shrink-0">
                <p className="text-xl font-bold">{bracket.total_score || 0}</p>
                <p className="text-xs text-muted-foreground">points</p>
              </div>

              {/* Status */}
              <Badge
                variant="outline"
                className={`flex-shrink-0 ${
                  bracket.status === "submitted" ? "bg-primary/10 text-primary border-primary/20" :
                  bracket.status === "locked" ? "bg-accent/10 text-accent-foreground border-accent/20" :
                  "bg-muted"
                }`}
              >
                {bracket.status}
              </Badge>
            </div>
          </Link>
        );
      })}
    </div>
  );
}