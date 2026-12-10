import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Target, Plus, Trash2 } from "lucide-react";
import type { OrgGoal } from "@/lib/types";

export default function AdminGoals() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetMetric: "",
    targetValue: "",
    month: new Date().toISOString().slice(0, 7),
  });
  const { toast } = useToast();

  const { data: goals = [], isLoading } = useQuery<OrgGoal[]>({
    queryKey: ["/api/admin/goals"],
  });

  const createGoalMutation = useMutation({
    mutationFn: (data: typeof formData) =>
      apiRequest("POST", "/api/admin/goals", {
        ...data,
        targetValue: data.targetValue ? parseInt(data.targetValue) : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/goals"] });
      setIsDialogOpen(false);
      setFormData({
        title: "",
        description: "",
        targetMetric: "",
        targetValue: "",
        month: new Date().toISOString().slice(0, 7),
      });
      toast({ title: "Goal created", description: "New organization goal has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create goal", variant: "destructive" });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/goals/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/goals"] });
      toast({ title: "Goal deleted", description: "Goal has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete goal", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    createGoalMutation.mutate(formData);
  };

  const currentMonthGoals = goals.filter(
    (g) => g.month === new Date().toISOString().slice(0, 7)
  );
  const otherGoals = goals.filter(
    (g) => g.month !== new Date().toISOString().slice(0, 7)
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
            Organization Goals
          </h1>
          <p className="mt-1 text-muted-foreground">
            Define and track monthly goals and KPIs.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-goal">
              <Plus className="mr-2 h-4 w-4" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Goal Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Reduce unresolved blockers"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  data-testid="input-goal-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the goal..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  data-testid="input-goal-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="targetMetric">Target Metric</Label>
                  <Input
                    id="targetMetric"
                    placeholder="e.g., Blockers resolved"
                    value={formData.targetMetric}
                    onChange={(e) => setFormData({ ...formData, targetMetric: e.target.value })}
                    data-testid="input-goal-metric"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetValue">Target Value</Label>
                  <Input
                    id="targetValue"
                    type="number"
                    placeholder="e.g., 50"
                    value={formData.targetValue}
                    onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                    data-testid="input-goal-value"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="month">Month</Label>
                <Input
                  id="month"
                  type="month"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  data-testid="input-goal-month"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createGoalMutation.isPending} data-testid="button-save-goal">
                  Create Goal
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : goals.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <h3 className="mt-4 text-lg font-medium">No goals yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first organization goal to start tracking progress.
            </p>
            <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {currentMonthGoals.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">This Month</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {currentMonthGoals.map((goal) => {
                  const progress = goal.targetValue
                    ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
                    : 0;
                  return (
                    <Card key={goal.id} data-testid={`goal-card-${goal.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold">{goal.title}</h3>
                            {goal.description && (
                              <p className="mt-1 text-sm text-muted-foreground">{goal.description}</p>
                            )}
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteGoalMutation.mutate(goal.id)}
                            data-testid={`button-delete-goal-${goal.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        {goal.targetValue && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-muted-foreground">{goal.targetMetric}</span>
                              <span className="font-medium">
                                {goal.currentValue} / {goal.targetValue} ({progress}%)
                              </span>
                            </div>
                            <Progress value={progress} className="h-2" />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {otherGoals.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Other Months</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {otherGoals.map((goal) => {
                  const progress = goal.targetValue
                    ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
                    : 0;
                  return (
                    <Card key={goal.id} className="opacity-75" data-testid={`goal-card-${goal.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{goal.title}</h3>
                              <Badge variant="secondary">{goal.month}</Badge>
                            </div>
                            {goal.description && (
                              <p className="mt-1 text-sm text-muted-foreground">{goal.description}</p>
                            )}
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteGoalMutation.mutate(goal.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        {goal.targetValue && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-muted-foreground">{goal.targetMetric}</span>
                              <span className="font-medium">
                                {goal.currentValue} / {goal.targetValue} ({progress}%)
                              </span>
                            </div>
                            <Progress value={progress} className="h-2" />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
