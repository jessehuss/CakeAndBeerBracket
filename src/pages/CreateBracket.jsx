import db from "@/api/client";
import { useState, useEffect } from "react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Save, Send, Users, Swords, Trophy, Loader2 } from "lucide-react";
import GroupPicker from "@/components/bracket/GroupPicker";
import KnockoutPicker from "@/components/bracket/KnockoutPicker";
import ThirdPlaceSelector from "@/components/bracket/ThirdPlaceSelector";
import { GROUP_LETTERS } from "@/lib/worldCupData";

const BRACKET_ID_KEY = "my_bracket_id";

export default function CreateBracket() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("info");

  const [form, setForm] = useState({
    bracket_title: "",
    participant_name: "",
    participant_email: "",
    group_winners: {},
    third_place_advancing: [],
    knockout_picks: {},
    champion: "",
    third_place_winner: "",
    status: "draft"
  });

  const savedBracketId = typeof window !== "undefined" ? localStorage.getItem(BRACKET_ID_KEY) : null;

  const { data: existingBracket, isLoading } = useQuery({
    queryKey: ["my-bracket", savedBracketId],
    queryFn: () => db.entities.Bracket.get(savedBracketId),
    enabled: !!savedBracketId,
  });

  const { data: settings = [] } = useQuery({
    queryKey: ["settings"],
    queryFn: () => db.entities.TournamentSettings.list()
  });

  const submissionsOpen = settings[0]?.submissions_open !== false;

  useEffect(() => {
    if (existingBracket) {
      setForm({
        bracket_title: existingBracket.bracket_title || "",
        participant_name: existingBracket.participant_name || "",
        participant_email: existingBracket.participant_email || "",
        group_winners: existingBracket.group_winners || {},
        third_place_advancing: existingBracket.third_place_advancing || [],
        knockout_picks: existingBracket.knockout_picks || {},
        champion: existingBracket.champion || "",
        third_place_winner: existingBracket.third_place_winner || "",
        status: existingBracket.status || "draft"
      });
    }
  }, [existingBracket]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (existingBracket) {
        return db.entities.Bracket.update(existingBracket.id, data);
      }
      return db.entities.Bracket.create(data);
    },
    onSuccess: (result) => {
      if (result?.id) {
        localStorage.setItem(BRACKET_ID_KEY, result.id);
      }
      queryClient.invalidateQueries({ queryKey: ["my-bracket"] });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      toast({ title: "Bracket saved!" });
    }
  });

  const handleSave = () => {
    saveMutation.mutate({ ...form, status: "draft" });
  };

  const handleSubmit = () => {
    // Validate
    const missingGroups = GROUP_LETTERS.filter(
      (g) => !form.group_winners?.[g]?.first || !form.group_winners?.[g]?.second
    );
    if (missingGroups.length > 0) {
      toast({
        title: "Incomplete bracket",
        description: `Please pick 1st and 2nd for groups: ${missingGroups.join(", ")}`,
        variant: "destructive"
      });
      return;
    }
    if (!form.champion) {
      toast({ title: "Please pick a champion", variant: "destructive" });
      return;
    }
    saveMutation.mutate({ ...form, status: "submitted" });
  };

  const isLocked = form.status === "locked" || !submissionsOpen;
  const isSubmitted = form.status === "submitted";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>);

  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-wider">MY BRACKET</h1>
          <p className="text-sm mt-1 text-[hsl(var(--foreground))]">
            {isLocked ?
            "Your bracket is locked." :
            isSubmitted ?
            "Your bracket is submitted. You can still edit until locked." :
            "Fill in your predictions and submit."}
          </p>
        </div>
        {!isLocked &&
        <div className="flex gap-2">
            <Button variant="outline" onClick={handleSave} disabled={saveMutation.isPending} className="bg-[hsl(var(--card))]">
              <Save className="w-4 h-4 mr-2" />
              Save Draft
            </Button>
            <Button onClick={handleSubmit} disabled={saveMutation.isPending}>
              <Send className="w-4 h-4 mr-2" />
              {isSubmitted ? "Update Submission" : "Submit Bracket"}
            </Button>
          </div>
        }
      </div>

      {isSubmitted &&
      <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-center gap-3">
          <Badge className="bg-primary text-primary-foreground">Submitted</Badge>
          <span className="text-sm">Your bracket has been submitted successfully!</span>
        </div>
      }

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="info" className="gap-2">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Info</span>
          </TabsTrigger>
          <TabsTrigger value="groups" className="gap-2">
            <Swords className="w-4 h-4" />
            <span className="hidden sm:inline">Groups</span>
          </TabsTrigger>
          <TabsTrigger value="knockout" className="gap-2">
            <Trophy className="w-4 h-4" />
            <span className="hidden sm:inline">Knockout</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-6 space-y-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md space-y-4">
            <div>
              <Label>Bracket Title</Label>
              <Input
                value={form.bracket_title}
                onChange={(e) => setForm({ ...form, bracket_title: e.target.value })}
                disabled={isLocked}
                placeholder="Your public bracket name (shown on leaderboard)" />
              
              <p className="text-xs text-muted-foreground mt-1">This is the name displayed publicly on the leaderboard.</p>
            </div>
            <div>
              <Label>Your Name</Label>
              <Input
                value={form.participant_name}
                onChange={(e) => setForm({ ...form, participant_name: e.target.value })}
                disabled={isLocked}
                placeholder="Enter your name" />
              
            </div>
            <div>
              <Label>Email</Label>
              <Input
                value={form.participant_email}
                onChange={(e) => setForm({ ...form, participant_email: e.target.value })}
                disabled={isLocked}
                placeholder="your@email.com" />
              
            </div>
          </div>
        </TabsContent>

        <TabsContent value="groups" className="mt-6 space-y-6">
          <GroupPicker
            groupWinners={form.group_winners}
            onChange={(gw) => setForm({ ...form, group_winners: gw })}
            disabled={isLocked} />
          
          <ThirdPlaceSelector
            groupWinners={form.group_winners}
            thirdPlaceAdvancing={form.third_place_advancing}
            onChange={(tpa) => setForm({ ...form, third_place_advancing: tpa })}
            disabled={isLocked} />
          
        </TabsContent>

        <TabsContent value="knockout" className="mt-6">
          <KnockoutPicker
            knockoutPicks={form.knockout_picks}
            groupWinners={form.group_winners}
            thirdPlaceAdvancing={form.third_place_advancing}
            champion={form.champion}
            onChange={(kp) => setForm({ ...form, knockout_picks: kp })}
            onChampionChange={(c) => setForm({ ...form, champion: c })}
            thirdPlaceWinner={form.third_place_winner}
            onThirdPlaceWinnerChange={(t) => setForm({ ...form, third_place_winner: t })}
            disabled={isLocked} />
          
        </TabsContent>
      </Tabs>
    </div>);

}