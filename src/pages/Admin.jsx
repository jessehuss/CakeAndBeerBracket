import db from "@/api/client";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Shield, Settings, Users, Swords, Loader2, RefreshCw, Save } from "lucide-react";
import GroupPicker from "@/components/bracket/GroupPicker";
import AdminBracketList from "@/components/admin/AdminBracketList";
import ScoringSettings from "@/components/admin/ScoringSettings";

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings = [], isLoading: loadingSettings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => db.entities.TournamentSettings.list(),
  });

  const { data: brackets = [], isLoading: loadingBrackets } = useQuery({
    queryKey: ["all-brackets"],
    queryFn: () => db.entities.Bracket.list("-created_date"),
  });

  const tournamentSettings = settings[0];
  const [submissionsOpen, setSubmissionsOpen] = useState(true);
  const [actualGroupResults, setActualGroupResults] = useState({});
  const [scoringRules, setScoringRules] = useState({});

  useEffect(() => {
    if (tournamentSettings) {
      setSubmissionsOpen(tournamentSettings.submissions_open !== false);
      setActualGroupResults(tournamentSettings.actual_group_results || {});
      setScoringRules(tournamentSettings.scoring_rules || {});
    }
  }, [tournamentSettings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (tournamentSettings) {
        return db.entities.TournamentSettings.update(tournamentSettings.id, data);
      }
      return db.entities.TournamentSettings.create({
        tournament_name: "2026 FIFA World Cup",
        ...data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["settings-public"] });
      toast({ title: "Settings saved!" });
    },
    onError: (err) => {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    },
  });

  const recalcMutation = useMutation({
    mutationFn: () => db.admin.recalculateScores(),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["all-brackets"] });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      toast({ title: `Scores recalculated for ${result.updated} brackets` });
    },
    onError: (err) => {
      toast({ title: "Recalculation failed", description: err.message, variant: "destructive" });
    },
  });

  const lockAllMutation = useMutation({
    mutationFn: () => db.admin.lockAllSubmitted(),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["all-brackets"] });
      toast({ title: `Locked ${result.locked} brackets` });
    },
    onError: (err) => {
      toast({ title: "Lock failed", description: err.message, variant: "destructive" });
    },
  });

  const togglePaymentMutation = useMutation({
    mutationFn: async ({ id, paid }) => db.entities.Bracket.update(id, { paid }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["all-brackets"] }),
    onError: (err) => {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    },
  });

  if (loadingSettings) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6 text-primary" />
        <h1 className="font-display text-3xl tracking-wider">ADMIN PANEL</h1>
      </div>

      <Tabs defaultValue="settings">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
          <TabsTrigger value="results" className="gap-2">
            <Swords className="w-4 h-4" />
            <span className="hidden sm:inline">Results</span>
          </TabsTrigger>
          <TabsTrigger value="brackets" className="gap-2">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Brackets</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-6 space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-6 max-w-lg">
            <h3 className="font-semibold text-base">General</h3>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Submissions Open</Label>
                <p className="text-xs text-muted-foreground">Allow participants to create/edit brackets</p>
              </div>
              <Switch
                checked={submissionsOpen}
                onCheckedChange={(v) => {
                  setSubmissionsOpen(v);
                  saveMutation.mutate({ submissions_open: v });
                }}
              />
            </div>
            <div className="pt-4 border-t border-border space-y-3">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => lockAllMutation.mutate()}
                disabled={lockAllMutation.isPending}
              >
                {lockAllMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Lock All Submitted Brackets
              </Button>
              <Button
                className="w-full"
                onClick={() => recalcMutation.mutate()}
                disabled={recalcMutation.isPending}
              >
                {recalcMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Recalculate All Scores
              </Button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Scoring Rules</h3>
              <Button
                size="sm"
                onClick={() => saveMutation.mutate({ scoring_rules: scoringRules })}
                disabled={saveMutation.isPending}
              >
                <Save className="w-3.5 h-3.5 mr-1" />
                Save
              </Button>
            </div>
            <ScoringSettings scoring={scoringRules} onChange={setScoringRules} />
          </div>
        </TabsContent>

        <TabsContent value="results" className="mt-6 space-y-4">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Actual Group Stage Results</h3>
              <Button
                size="sm"
                onClick={() => saveMutation.mutate({ actual_group_results: actualGroupResults })}
                disabled={saveMutation.isPending}
              >
                Save Results
              </Button>
            </div>
            <GroupPicker
              groupWinners={actualGroupResults}
              onChange={setActualGroupResults}
              disabled={false}
            />
          </div>
        </TabsContent>

        <TabsContent value="brackets" className="mt-6">
          {loadingBrackets ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <AdminBracketList
              brackets={brackets}
              onTogglePayment={(id, paid) => togglePaymentMutation.mutate({ id, paid })}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
