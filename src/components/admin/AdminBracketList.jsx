import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ExternalLink } from "lucide-react";

export default function AdminBracketList({ brackets, onTogglePayment }) {
  if (!brackets.length) {
    return <p className="text-muted-foreground text-sm py-8 text-center">No brackets submitted yet.</p>;
  }

  const paidCount = brackets.filter((b) => b.paid).length;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex gap-4 text-sm text-muted-foreground">
        <span><strong className="text-foreground">{brackets.length}</strong> total</span>
        <span><strong className="text-primary">{paidCount}</strong> paid</span>
        <span><strong className="text-destructive">{brackets.length - paidCount}</strong> unpaid</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Participant</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Email</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Champion</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Score</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground">Paid</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {brackets.map((bracket) =>
            <tr key={bracket.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3 font-medium">{bracket.participant_name}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{bracket.participant_email}</td>
                <td className="px-4 py-3">{bracket.champion || "—"}</td>
                <td className="px-4 py-3 text-right font-bold text-primary">{bracket.total_score ?? 0}</td>
                <td className="px-4 py-3">
                  <Badge
                  variant="outline"
                  className={
                  bracket.status === "submitted" ? "bg-primary/10 text-primary border-primary/20" :
                  bracket.status === "locked" ? "bg-muted text-muted-foreground" :
                  "bg-muted/50 text-muted-foreground"
                  }>
                  
                    {bracket.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <Switch
                    checked={!!bracket.paid}
                    onCheckedChange={(v) => onTogglePayment(bracket.id, v)}
                    className="data-[state=checked]:bg-green-500" />
                  
                    <span className={`text-xs font-medium text-[hsl(var(--accent))] ${bracket.paid ? "" : "text-muted-foreground"}`}>
                      {bracket.paid ? "Paid" : "Unpaid"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/brackets/${bracket.id}/edit`}
                      className="text-xs text-primary hover:underline"
                    >
                      Edit
                    </Link>
                    <Link to={`/bracket/${bracket.id}`} className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>);

}