import { GROUPS, GROUP_LETTERS } from "@/lib/worldCupData";
import { getFlag } from "@/lib/countryFlags";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function GroupPicker({ groupWinners, onChange, disabled }) {
  const handleChange = (group, position, team) => {
    const current = { ...(groupWinners || {}) };
    if (!current[group]) current[group] = {};
    current[group] = { ...current[group], [position]: team };
    
    // If same team picked for multiple positions, clear the others
    const positions = ["first", "second", "third"];
    for (const pos of positions) {
      if (pos !== position && current[group][pos] === team) {
        current[group][pos] = "";
      }
    }
    
    onChange(current);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {GROUP_LETTERS.map((letter) => {
        const teams = GROUPS[letter];
        const picks = groupWinners?.[letter] || {};
        
        return (
          <div
            key={letter}
            className="bg-card border border-border rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-display text-base tracking-wider px-3">
                {letter}
              </Badge>
              <span className="text-sm font-medium text-muted-foreground">Group {letter}</span>
            </div>
            
            <div className="space-y-2">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  🥇 1st Place
                </label>
                <Select
                  value={picks.first || ""}
                  onValueChange={(v) => handleChange(letter, "first", v)}
                  disabled={disabled}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select winner" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team} value={team}>{getFlag(team)} {team}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  🥈 2nd Place
                </label>
                <Select
                  value={picks.second || ""}
                  onValueChange={(v) => handleChange(letter, "second", v)}
                  disabled={disabled}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select runner-up" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team} value={team}>{getFlag(team)} {team}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  🥉 3rd Place
                </label>
                <Select
                  value={picks.third || ""}
                  onValueChange={(v) => handleChange(letter, "third", v)}
                  disabled={disabled}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select 3rd place" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team} value={team}>{getFlag(team)} {team}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2 border-t border-border">
              {teams.map((team) => (
                <div key={team} className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                  <span className="text-base leading-none flex-shrink-0">{getFlag(team)}</span>
                  <span className="text-[11px] font-medium text-foreground truncate leading-none">{team}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}