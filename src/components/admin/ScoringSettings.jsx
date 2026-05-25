import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SCORE_FIELDS = [
  { key: "group_first",        label: "1st Place (Group)",        section: "group" },
  { key: "group_second",       label: "2nd Place (Group)",        section: "group" },
  { key: "group_third",        label: "3rd Place (Group)",        section: "group" },
  { key: "group_perfect_bonus",label: "Perfect Group Bonus",      section: "group" },
  { key: "round_of_32",        label: "Round of 32 correct pick", section: "knockout" },
  { key: "round_of_16",        label: "Round of 16 correct pick", section: "knockout" },
  { key: "quarterfinal",       label: "Quarterfinal correct pick", section: "knockout" },
  { key: "semifinal",          label: "Semifinal correct pick",   section: "knockout" },
  { key: "final",              label: "Final correct pick",       section: "knockout" },
  { key: "champion",           label: "Champion correct pick",    section: "knockout" },
];

const DEFAULTS = {
  group_first: 3, group_second: 2, group_third: 1, group_perfect_bonus: 1,
  round_of_32: 2, round_of_16: 3, quarterfinal: 5, semifinal: 8, final: 10, champion: 15,
};

export default function ScoringSettings({ scoring, onChange }) {
  const vals = { ...DEFAULTS, ...(scoring || {}) };

  const handleChange = (key, raw) => {
    const num = parseFloat(raw);
    onChange({ ...vals, [key]: isNaN(num) ? 0 : num });
  };

  const groupFields = SCORE_FIELDS.filter(f => f.section === "group");
  const knockoutFields = SCORE_FIELDS.filter(f => f.section === "knockout");

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Group Stage</h4>
        <div className="grid grid-cols-2 gap-3">
          {groupFields.map(({ key, label }) => (
            <div key={key}>
              <Label className="text-xs text-muted-foreground mb-1 block">{label}</Label>
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={vals[key]}
                  onChange={e => handleChange(key, e.target.value)}
                  className="h-8 w-20 text-sm"
                />
                <span className="text-xs text-muted-foreground">pts</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Knockout Rounds</h4>
        <div className="grid grid-cols-2 gap-3">
          {knockoutFields.map(({ key, label }) => (
            <div key={key}>
              <Label className="text-xs text-muted-foreground mb-1 block">{label}</Label>
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={vals[key]}
                  onChange={e => handleChange(key, e.target.value)}
                  className="h-8 w-20 text-sm"
                />
                <span className="text-xs text-muted-foreground">pts</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}