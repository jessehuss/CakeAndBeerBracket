import {
  ROUND_OF_32_MATCHUPS,
  ROUND_OF_16_FEEDS,
  QUARTERFINAL_FEEDS,
  SEMIFINAL_FEEDS,
  resolveThirdPlaceTeam } from
"@/lib/worldCupData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getR32Label(matchup, groupWinners) {
  const resolve = (side) => {
    if (side.pos === "third") return resolveThirdPlaceTeam(matchup.match, groupWinners);
    const g = groupWinners?.[side.group] || {};
    if (g[side.pos]) return g[side.pos];
    if (side.pos === "first") return `Winner Group ${side.group}`;
    return `Runner-up Group ${side.group}`;
  };
  return [resolve(matchup.teamA), resolve(matchup.teamB)];
}

function getMatchTeams(roundKey, matchIndex, knockoutPicks, groupWinners) {
  if (roundKey === "round_of_32") {
    return getR32Label(ROUND_OF_32_MATCHUPS[matchIndex], groupWinners);
  }
  const feedsMap = {
    round_of_16: ROUND_OF_16_FEEDS,
    quarterfinal: QUARTERFINAL_FEEDS,
    semifinal: SEMIFINAL_FEEDS
  };
  const prevKeyMap = {
    round_of_16: "round_of_32",
    quarterfinal: "round_of_16",
    semifinal: "quarterfinal"
  };
  const feeds = feedsMap[roundKey];
  const prevKey = prevKeyMap[roundKey];
  const pair = feeds?.[matchIndex];
  if (!pair) return ["TBD", "TBD"];
  const prev = knockoutPicks?.[prevKey] || [];
  return [prev[pair[0]] || "TBD", prev[pair[1]] || "TBD"];
}

function isReal(t) {
  return t && t !== "TBD" && !t.startsWith("Winner") && !t.startsWith("Runner") && !t.startsWith("Top") && !t.startsWith("3rd") && !t.startsWith("A Third");
}

// ─── Single match block (label style, like the image) ────────────────────────

function MatchBlock({ matchNum, teamA, teamB, pick, onPick, disabled }) {
  const canPick = isReal(teamA) && isReal(teamB);
  const pickable = canPick && !disabled;

  return (
    <div className="flex flex-col bg-card border border-border rounded-lg p-2 shadow-sm" style={{ width: `${COL_W}px` }}>
      {/* Match number header */}
      <div className="text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wide">Match {matchNum}</div>
      {/* Team A */}
      <div className={cn(
        "text-[11px] truncate px-1 py-0.5 rounded",
        isReal(teamA) ? "text-foreground font-medium" : "text-muted-foreground",
        pick === teamA && isReal(teamA) && "bg-primary/10 text-primary font-bold"
      )}>
        {teamA}
      </div>
      {/* Divider */}
      <div className="text-[9px] text-muted-foreground/50 text-center my-0.5">vs</div>
      {/* Team B */}
      <div className={cn(
        "text-[11px] truncate px-1 py-0.5 rounded",
        isReal(teamB) ? "text-foreground font-medium" : "text-muted-foreground",
        pick === teamB && isReal(teamB) && "bg-primary/10 text-primary font-bold"
      )}>
        {teamB}
      </div>
      {/* Picker */}
      <div className="mt-1.5">
        <Select value={pick || ""} onValueChange={onPick} disabled={!pickable}>
          <SelectTrigger className="h-6 text-[11px] px-1.5 w-full">
            <SelectValue placeholder={pickable ? "Pick winner" : "—"} />
          </SelectTrigger>
          <SelectContent>
            {isReal(teamA) && <SelectItem value={teamA} className="text-xs">{teamA}</SelectItem>}
            {isReal(teamB) && <SelectItem value={teamB} className="text-xs">{teamB}</SelectItem>}
          </SelectContent>
        </Select>
      </div>
    </div>);

}

// ─── Connector SVG between rounds ─────────────────────────────────────────────

// Draws the bracket lines connecting 2 matches on the left to 1 match on the right
// topOffset and bottomOffset are the vertical centers (in px) of the two source matches
// midY is the vertical center of the destination match
function BracketLines({ containerH, topFrac, botFrac }) {
  // topFrac/botFrac: 0..1 position of the two source match centers within this connector's height
  const midFrac = (topFrac + botFrac) / 2;
  return (
    <svg
      width="24"
      height="100%"
      viewBox={`0 0 24 100`}
      preserveAspectRatio="none"
      style={{ display: "block", flexShrink: 0, width: "24px", height: "100%" }}>
      
      {/* horizontal from top match */}
      <line x1="0" y1={`${topFrac * 100}`} x2="12" y2={`${topFrac * 100}`} stroke="hsl(var(--border))" strokeWidth="1.5" />
      {/* horizontal from bottom match */}
      <line x1="0" y1={`${botFrac * 100}`} x2="12" y2={`${botFrac * 100}`} stroke="hsl(var(--border))" strokeWidth="1.5" />
      {/* vertical joining */}
      <line x1="12" y1={`${topFrac * 100}`} x2="12" y2={`${botFrac * 100}`} stroke="hsl(var(--border))" strokeWidth="1.5" />
      {/* horizontal out to next match */}
      <line x1="12" y1={`${midFrac * 100}`} x2="24" y2={`${midFrac * 100}`} stroke="hsl(var(--border))" strokeWidth="1.5" />
    </svg>);

}

// ─── The bracket layout ───────────────────────────────────────────────────────

// Each "row slot" represents one R32 match worth of vertical space
// We use a fixed row height and calculate positions precisely

const ROW_H = 100; // px per R32 match slot
const MATCH_BLOCK_H = 92; // height of a match block with card padding
const COL_W = 170; // width of each round column
const COL_GAP = 28; // connector width

function matchCenterY(slotIndex, slotSpan) {
  // slot index 0-based, slotSpan = how many R32 slots this match occupies
  const top = slotIndex * ROW_H;
  return top + slotSpan * ROW_H / 2;
}

// Bracket structure: top half (slots 0-7) and bottom half (slots 8-15)
// R32: each match occupies 1 slot
// R16: each match spans 2 R32 slots
// QF: each match spans 4 R32 slots
// SF: each match spans 8 R32 slots
// Final: spans all 16 slots (center)

// Top half matchups in slot order:
// Slot 0: R32 match idx 0 (M74)
// Slot 1: R32 match idx 1 (M77)
// Slot 2: R32 match idx 2 (M73)
// Slot 3: R32 match idx 3 (M75)
// Slot 4: R32 match idx 4 (M83)
// Slot 5: R32 match idx 5 (M84)
// Slot 6: R32 match idx 6 (M81)
// Slot 7: R32 match idx 7 (M82)
// Bottom half:
// Slot 8:  R32 match idx 8  (M76)
// Slot 9:  R32 match idx 9  (M78)
// Slot 10: R32 match idx 10 (M79)
// Slot 11: R32 match idx 11 (M80)
// Slot 12: R32 match idx 12 (M86)
// Slot 13: R32 match idx 13 (M88)
// Slot 14: R32 match idx 14 (M85)
// Slot 15: R32 match idx 15 (M87)

const TOTAL_SLOTS = 16;
const TOTAL_H = TOTAL_SLOTS * ROW_H;

// Define each round's matches with their slot ranges
const BRACKET_DEF = {
  round_of_32: [
  // top half
  { idx: 0, slot: 0 }, { idx: 1, slot: 1 }, { idx: 2, slot: 2 }, { idx: 3, slot: 3 },
  { idx: 4, slot: 4 }, { idx: 5, slot: 5 }, { idx: 6, slot: 6 }, { idx: 7, slot: 7 },
  // bottom half
  { idx: 8, slot: 8 }, { idx: 9, slot: 9 }, { idx: 10, slot: 10 }, { idx: 11, slot: 11 },
  { idx: 12, slot: 12 }, { idx: 13, slot: 13 }, { idx: 14, slot: 14 }, { idx: 15, slot: 15 }],

  round_of_16: [
  // top half: M89(slots 0-1), M90(slots 2-3), M93(slots 4-5), M94(slots 6-7)
  { idx: 0, slot: 0, span: 2, matchNum: 89 },
  { idx: 1, slot: 2, span: 2, matchNum: 90 },
  { idx: 2, slot: 4, span: 2, matchNum: 93 },
  { idx: 3, slot: 6, span: 2, matchNum: 94 },
  // bottom half: M91(slots 8-9), M92(slots 10-11), M95(slots 12-13), M96(slots 14-15)
  { idx: 4, slot: 8, span: 2, matchNum: 91 },
  { idx: 5, slot: 10, span: 2, matchNum: 92 },
  { idx: 6, slot: 12, span: 2, matchNum: 95 },
  { idx: 7, slot: 14, span: 2, matchNum: 96 }],

  quarterfinal: [
  // top: M97(slots 0-3), M98(slots 4-7)
  { idx: 0, slot: 0, span: 4, matchNum: 97 },
  { idx: 1, slot: 4, span: 4, matchNum: 98 },
  // bottom: M99(slots 8-11), M100(slots 12-15)
  { idx: 2, slot: 8, span: 4, matchNum: 99 },
  { idx: 3, slot: 12, span: 4, matchNum: 100 }],

  semifinal: [
  // top: M101(slots 0-7)
  { idx: 0, slot: 0, span: 8, matchNum: 101 },
  // bottom: M102(slots 8-15)
  { idx: 1, slot: 8, span: 8, matchNum: 102 }]

};

// ─── Absolute-positioned bracket column ──────────────────────────────────────

function BracketColumn({ roundKey, def, knockoutPicks, groupWinners, onPick, disabled }) {
  return (
    <div style={{ position: "relative", height: `${TOTAL_H}px`, width: `${COL_W}px`, flexShrink: 0 }} className="rounded-lg">
      {def.map(({ idx, slot, span = 1, matchNum }) => {
        const top = slot * ROW_H;
        const height = span * ROW_H;
        const centerY = top + height / 2;
        const blockTop = Math.max(top, centerY - MATCH_BLOCK_H / 2);

        const [tA, tB] = getMatchTeams(roundKey, idx, knockoutPicks, groupWinners);
        const pick = knockoutPicks?.[roundKey]?.[idx] || "";
        const mNum = matchNum || ROUND_OF_32_MATCHUPS[idx]?.match;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: `${blockTop}px`,
              left: 0,
              width: `${COL_W}px`
            }}>
            
            <MatchBlock
              matchNum={mNum}
              teamA={tA}
              teamB={tB}
              pick={pick}
              onPick={(v) => onPick(roundKey, idx, v)}
              disabled={disabled} />
            
          </div>);

      })}
    </div>);

}

// ─── Connector column between two rounds ─────────────────────────────────────

function ConnectorColumn({ fromDef, toDef }) {
  return (
    <div style={{ position: "relative", height: `${TOTAL_H}px`, width: `${COL_GAP}px`, flexShrink: 0 }}>
      {toDef.map(({ idx, slot, span = 1 }) => {
        // The two source matches are consecutive pairs in fromDef that map to this match
        // Sources: fromDef entries whose slot falls within [slot, slot+span)
        const sources = fromDef.filter((s) => {
          const sCenter = s.slot + (s.span || 1) / 2;
          return sCenter >= slot && sCenter < slot + span;
        });
        if (sources.length < 2) return null;

        const destTop = slot * ROW_H;
        const destH = span * ROW_H;
        const destCenter = destTop + destH / 2;

        // source centers
        const src0 = sources[0];
        const src1 = sources[sources.length - 1];
        const src0Center = src0.slot * ROW_H + (src0.span || 1) * ROW_H / 2;
        const src1Center = src1.slot * ROW_H + (src1.span || 1) * ROW_H / 2;

        // bounding box of this connector
        const boxTop = Math.min(src0Center, destTop);
        const boxBot = Math.max(src1Center, destTop + destH);
        const boxH = boxBot - boxTop;

        const top0Frac = (src0Center - boxTop) / boxH;
        const bot0Frac = (src1Center - boxTop) / boxH;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: `${boxTop}px`,
              height: `${boxH}px`,
              left: 0,
              right: 0
            }}>
            
            <BracketLines topFrac={top0Frac} botFrac={bot0Frac} />
          </div>);

      })}
    </div>);

}

// ─── Final / Championship / Third Place column ────────────────────────────────

function FinalColumn({ knockoutPicks, groupWinners, champion, onChampionChange, thirdPlaceWinner, onThirdPlaceWinnerChange, disabled }) {
  const sfPicks = knockoutPicks?.semifinal || [];
  const teamA = sfPicks[0] || "TBD";
  const teamB = sfPicks[1] || "TBD";

  // Third place: losers of SF
  const sf0teams = getMatchTeams("semifinal", 0, knockoutPicks, groupWinners);
  const sf1teams = getMatchTeams("semifinal", 1, knockoutPicks, groupWinners);
  const loser0 = sf0teams.find((t) => t !== sfPicks[0] && isReal(t));
  const loser1 = sf1teams.find((t) => t !== sfPicks[1] && isReal(t));

  const canPickChamp = isReal(teamA) && isReal(teamB);

  // Final match is centered between the two SF matches (slots 0-7 and 8-15 centers)
  // SF[0] center = slot 4 center = 4*ROW_H, SF[1] center = slot 12 center = 12*ROW_H
  const finalCenterY = TOTAL_H / 2;
  const champTop = finalCenterY - 100;

  // Third place below championship
  const thirdPlaceTop = finalCenterY + 80;

  return (
    <div style={{ position: "relative", height: `${TOTAL_H}px`, width: `${COL_W}px`, flexShrink: 0 }}>
      {/* Championship */}
      <div style={{ position: "absolute", top: `${champTop}px`, left: 0, width: `${COL_W}px` }} className="bg-card border border-accent/40 rounded-lg p-2 shadow-sm">
        <div className="text-[10px] font-bold text-accent mb-1 uppercase tracking-wide">🏆 Championship</div>
        <div className={cn("text-[11px] px-1 py-0.5 rounded truncate", isReal(teamA) ? "text-foreground font-medium" : "text-muted-foreground", champion === teamA && isReal(teamA) && "bg-primary/10 text-primary font-bold")}>
          {teamA}
        </div>
        <div className="text-[9px] text-muted-foreground/50 text-center my-0.5">vs</div>
        <div className={cn("text-[11px] px-1 py-0.5 rounded truncate", isReal(teamB) ? "text-foreground font-medium" : "text-muted-foreground", champion === teamB && isReal(teamB) && "bg-primary/10 text-primary font-bold")}>
          {teamB}
        </div>
        <div className="mt-1.5">
          <Select value={champion || ""} onValueChange={onChampionChange} disabled={!canPickChamp || disabled}>
            <SelectTrigger className="h-6 text-[11px] px-1.5 w-full border-accent/50 bg-accent/5">
              <SelectValue placeholder={canPickChamp ? "🏆 Pick Champion" : "—"} />
            </SelectTrigger>
            <SelectContent>
              {isReal(teamA) && <SelectItem value={teamA} className="text-xs">{teamA}</SelectItem>}
              {isReal(teamB) && <SelectItem value={teamB} className="text-xs">{teamB}</SelectItem>}
            </SelectContent>
          </Select>
        </div>
        {champion && isReal(champion) &&
          <div className="mt-1.5 text-center">
            <span className="text-[13px]">🏆</span>
            <span className="text-[11px] font-bold text-accent ml-1">{champion}</span>
          </div>
        }
      </div>

      {/* Third Place */}
      <div style={{ position: "absolute", top: `${thirdPlaceTop}px`, left: 0, width: `${COL_W}px` }} className="bg-card border border-border rounded-lg p-2 shadow-sm">
        <div className="text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wide">🥉 Third Place</div>
        <div className={cn("text-[11px] px-1 py-0.5 rounded truncate", isReal(loser0) ? "text-foreground font-medium" : "text-muted-foreground", thirdPlaceWinner === loser0 && isReal(loser0) && "bg-primary/10 text-primary font-bold")}>
          {loser0 || "Loser Match 101"}
        </div>
        <div className="text-[9px] text-muted-foreground/50 text-center my-0.5">vs</div>
        <div className={cn("text-[11px] px-1 py-0.5 rounded truncate", isReal(loser1) ? "text-foreground font-medium" : "text-muted-foreground", thirdPlaceWinner === loser1 && isReal(loser1) && "bg-primary/10 text-primary font-bold")}>
          {loser1 || "Loser Match 102"}
        </div>
        <div className="mt-1.5">
          <Select value={thirdPlaceWinner || ""} onValueChange={onThirdPlaceWinnerChange} disabled={!(isReal(loser0) && isReal(loser1)) || disabled}>
            <SelectTrigger className="h-6 text-[11px] px-1.5 w-full">
              <SelectValue placeholder={(isReal(loser0) && isReal(loser1)) ? "Pick 3rd place" : "—"} />
            </SelectTrigger>
            <SelectContent>
              {isReal(loser0) && <SelectItem value={loser0} className="text-xs">{loser0}</SelectItem>}
              {isReal(loser1) && <SelectItem value={loser1} className="text-xs">{loser1}</SelectItem>}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>);

}

// ─── Connector from SF to Final ───────────────────────────────────────────────

function SFToFinalConnector({ knockoutPicks, groupWinners }) {
  const sfPicks = knockoutPicks?.semifinal || [];
  const sf0Center = 4 * ROW_H; // slot 0 span 8 → center at slot 4
  const sf1Center = 12 * ROW_H; // slot 8 span 8 → center at slot 12
  const finalCenter = TOTAL_H / 2; // 8 * ROW_H

  const boxTop = sf0Center;
  const boxH = sf1Center - sf0Center;

  const top0Frac = 0;
  const bot0Frac = 1;

  return (
    <div style={{ position: "relative", height: `${TOTAL_H}px`, width: `${COL_GAP}px`, flexShrink: 0 }}>
      <div style={{ position: "absolute", top: `${boxTop}px`, height: `${boxH}px`, left: 0, right: 0 }}>
        <BracketLines topFrac={top0Frac} botFrac={bot0Frac} />
      </div>
    </div>);

}

// ─── Round header row ─────────────────────────────────────────────────────────

function RoundHeaders() {
  const cols = [
  { label: "Round of 32", w: COL_W },
  { label: "", w: COL_GAP },
  { label: "Round of 16", w: COL_W },
  { label: "", w: COL_GAP },
  { label: "Quarter Final", w: COL_W },
  { label: "", w: COL_GAP },
  { label: "Semi Final", w: COL_W },
  { label: "", w: COL_GAP },
  { label: "Final / Champion", w: COL_W }];

  return (
    <div className="flex items-center mb-3 gap-0">
      {cols.map(({ label, w }, i) =>
      <div key={i} style={{ width: `${w}px`, flexShrink: 0 }} className="text-center bg-[hsl(var(--card))] rounded-2xl">
          {label &&
        <span className="text-xs font-bold uppercase tracking-wider text-primary">{label}</span>
        }
        </div>
      )}
    </div>);

}

// ─── Main component ───────────────────────────────────────────────────────────

export default function KnockoutPicker({ knockoutPicks, groupWinners, champion, onChange, onChampionChange, thirdPlaceWinner, onThirdPlaceWinnerChange, disabled }) {
  const handlePick = (roundKey, matchIndex, team) => {
    const current = { ...(knockoutPicks || {}) };
    if (!current[roundKey]) current[roundKey] = [];
    const arr = [...current[roundKey]];
    arr[matchIndex] = team;
    current[roundKey] = arr;
    onChange(current);
  };

  const totalW = COL_W * 5 + COL_GAP * 4;

  return (
    <div className="space-y-1">
      <div className="overflow-x-auto pb-4">
        <div style={{ minWidth: `${totalW}px` }}>
          <RoundHeaders />
          <div className="flex items-start gap-0">
            {/* R32 */}
            <BracketColumn
              roundKey="round_of_32"
              def={BRACKET_DEF.round_of_32}
              knockoutPicks={knockoutPicks}
              groupWinners={groupWinners}
              onPick={handlePick}
              disabled={disabled} />
            
            {/* R32→R16 connectors */}
            <ConnectorColumn fromDef={BRACKET_DEF.round_of_32} toDef={BRACKET_DEF.round_of_16} />
            {/* R16 */}
            <BracketColumn
              roundKey="round_of_16"
              def={BRACKET_DEF.round_of_16}
              knockoutPicks={knockoutPicks}
              groupWinners={groupWinners}
              onPick={handlePick}
              disabled={disabled} />
            
            {/* R16→QF connectors */}
            <ConnectorColumn fromDef={BRACKET_DEF.round_of_16} toDef={BRACKET_DEF.quarterfinal} />
            {/* QF */}
            <BracketColumn
              roundKey="quarterfinal"
              def={BRACKET_DEF.quarterfinal}
              knockoutPicks={knockoutPicks}
              groupWinners={groupWinners}
              onPick={handlePick}
              disabled={disabled} />
            
            {/* QF→SF connectors */}
            <ConnectorColumn fromDef={BRACKET_DEF.quarterfinal} toDef={BRACKET_DEF.semifinal} />
            {/* SF */}
            <BracketColumn
              roundKey="semifinal"
              def={BRACKET_DEF.semifinal}
              knockoutPicks={knockoutPicks}
              groupWinners={groupWinners}
              onPick={handlePick}
              disabled={disabled} />
            
            {/* SF→Final connector */}
            <SFToFinalConnector knockoutPicks={knockoutPicks} groupWinners={groupWinners} />
            {/* Final / Championship / Third Place */}
            <FinalColumn
              knockoutPicks={knockoutPicks}
              groupWinners={groupWinners}
              champion={champion}
              onChampionChange={onChampionChange}
              thirdPlaceWinner={thirdPlaceWinner}
              onThirdPlaceWinnerChange={onThirdPlaceWinnerChange}
              disabled={disabled} />
            
          </div>
        </div>
      </div>
    </div>);

}