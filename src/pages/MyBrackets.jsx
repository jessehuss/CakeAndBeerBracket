import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trophy, Pencil, Loader2 } from "lucide-react";
import db from "@/api/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/AuthContext";

export default function MyBrackets() {
  const { user } = useAuth();

  const { data: brackets = [], isLoading } = useQuery({
    queryKey: ["my-brackets"],
    queryFn: () => db.entities.Bracket.mine("-updated_date"),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-wider">MY BRACKETS</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Signed in as {user?.name} ({user?.email})
          </p>
        </div>
        <Link to="/brackets/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New bracket
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : brackets.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Trophy className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground mb-4">You have not created any brackets yet.</p>
          <Link to="/brackets/new">
            <Button>Create your first bracket</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {brackets.map((bracket) => (
            <div
              key={bracket.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-card border border-border rounded-xl"
            >
              <div>
                <p className="font-semibold">{bracket.bracket_title || bracket.participant_name || "Untitled"}</p>
                <p className="text-sm text-muted-foreground">{bracket.participant_name}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline">{bracket.status}</Badge>
                  <span className="text-sm text-muted-foreground">{bracket.total_score ?? 0} pts</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/bracket/${bracket.id}`}>
                  <Button variant="outline" size="sm">View</Button>
                </Link>
                <Link to={`/brackets/${bracket.id}/edit`}>
                  <Button size="sm" className="gap-1">
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
