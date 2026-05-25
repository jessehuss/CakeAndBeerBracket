import { GROUP_LETTERS, GROUPS } from "@/lib/worldCupData";
import { getFlag } from "@/lib/countryFlags";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function ThirdPlaceSelector({ groupWinners, thirdPlaceAdvancing, onChange, disabled }) {
  // Collect all third-place picks from each group
  const allThirds = GROUP_LETTERS
    .map(g => ({ group: g, team: groupWinners?.[g]?.third }))
    .filter(({ team }) => team && team !== "");

  const selected = thirdPlaceAdvancing || [];

  const toggle = (team) => {
    if (disabled) return;
    if (selected.includes(team)) {
      onChange(selected.filter(t => t !== team));
    } else if (selected.length < 8) {
      onChange([...selected, team]);
    }
  };

  const needed = 8 - selected.length;

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Top 8 Third-Place Teams</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Select the 8 third-place teams that advance to the Round of 32
          </p>
        </div>
        <Badge variant={needed === 0 ? "default" : "outline"} className={needed === 0 ? "bg-primary" : ""}>
          {selected.length}/8 selected
        </Badge>
      </div>

      {allThirds.length === 0 ? (
        <p className="text-xs text-muted-foreground italic py-2">
          Pick 3rd-place teams in the Groups section above to see them here.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {allThirds.map(({ group, team }) => {
              const isSelected = selected.includes(team);
              const isDisabled = disabled || (!isSelected && selected.length >= 8);
              return (
                <button
                  key={group}
                  onClick={() => toggle(team)}
                  disabled={isDisabled}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : isDisabled
                      ? "bg-muted/50 text-muted-foreground border-border cursor-not-allowed opacity-50"
                      : "bg-card text-foreground border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer"
                  )}
                >
                  <span>{getFlag(team)}</span>
                  <span>{team}</span>
                  <span className="text-[10px] opacity-60">Grp {group}</span>
                </button>
              );
            })}
          </div>

          {allThirds.length < 12 && (
            <p className="text-xs text-muted-foreground italic">
              Complete all group picks to see all 12 third-place teams.
            </p>
          )}

          {needed > 0 && allThirds.length > 0 && (
            <p className="text-xs text-amber-600 font-medium">
              {needed} more team{needed !== 1 ? "s" : ""} needed to complete your selection.
            </p>
          )}
        </>
      )}
    </div>
  );
}