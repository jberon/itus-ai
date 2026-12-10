import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  MessageSquare,
  Tag,
  CheckSquare,
  TrendingUp,
  Target,
} from "lucide-react";
import type { OrgInsights, OrgGoal } from "@/lib/types";

export default function AdminDashboard() {
  const { data: insights, isLoading: loadingInsights } = useQuery<OrgInsights>({
    queryKey: ["/api/admin/insights"],
  });

  const { data: goals = [], isLoading: loadingGoals } = useQuery<OrgGoal[]>({
    queryKey: ["/api/admin/goals"],
  });

  if (loadingInsights) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const totalTasks = (insights?.taskStats?.open || 0) + 
    (insights?.taskStats?.inProgress || 0) + 
    (insights?.taskStats?.done || 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          Organization Overview
        </h1>
        <p className="mt-1 text-muted-foreground">
          Aggregated insights across your organization.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {insights?.activeUsers || 0}
                </p>
                <p className="text-sm text-muted-foreground">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-1/10">
                <MessageSquare className="h-6 w-6 text-chart-1" />
              </div>
              <div>
                <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {insights?.conversationsPerDay?.reduce((sum, d) => sum + d.count, 0) || 0}
                </p>
                <p className="text-sm text-muted-foreground">Conversations (7d)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                <Tag className="h-6 w-6 text-chart-3" />
              </div>
              <div>
                <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {insights?.topThemes?.length || 0}
                </p>
                <p className="text-sm text-muted-foreground">Unique Themes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
                <CheckSquare className="h-6 w-6 text-chart-2" />
              </div>
              <div>
                <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {totalTasks}
                </p>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Tag className="h-4 w-4" />
              Top Themes Across Organization
            </CardTitle>
          </CardHeader>
          <CardContent>
            {insights?.topThemes && insights.topThemes.length > 0 ? (
              <div className="space-y-3">
                {insights.topThemes.slice(0, 6).map((theme, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{theme.name}</span>
                        <span className="text-xs text-muted-foreground">{theme.count}</span>
                      </div>
                      <Progress 
                        value={(theme.count / Math.max(...insights.topThemes.map(t => t.count))) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Tag className="mx-auto h-8 w-8 text-muted-foreground/30" />
                <p className="mt-2 text-sm text-muted-foreground">No themes yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckSquare className="h-4 w-4" />
              Task Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Open</span>
                  <span className="text-sm font-medium">{insights?.taskStats?.open || 0}</span>
                </div>
                <Progress 
                  value={totalTasks > 0 ? ((insights?.taskStats?.open || 0) / totalTasks) * 100 : 0} 
                  className="h-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">In Progress</span>
                  <span className="text-sm font-medium">{insights?.taskStats?.inProgress || 0}</span>
                </div>
                <Progress 
                  value={totalTasks > 0 ? ((insights?.taskStats?.inProgress || 0) / totalTasks) * 100 : 0} 
                  className="h-2 [&>div]:bg-chart-1"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Completed</span>
                  <span className="text-sm font-medium">{insights?.taskStats?.done || 0}</span>
                </div>
                <Progress 
                  value={totalTasks > 0 ? ((insights?.taskStats?.done || 0) / totalTasks) * 100 : 0} 
                  className="h-2 [&>div]:bg-chart-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4" />
            Organization Goals
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingGoals ? (
            <div className="space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : goals.length > 0 ? (
            <div className="space-y-4">
              {goals.slice(0, 3).map((goal) => {
                const progress = goal.targetValue 
                  ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
                  : 0;
                return (
                  <div key={goal.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h4 className="font-medium">{goal.title}</h4>
                        {goal.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{goal.description}</p>
                        )}
                      </div>
                      <Badge variant="secondary">{goal.month}</Badge>
                    </div>
                    {goal.targetValue && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">{goal.targetMetric}</span>
                          <span className="font-medium">{goal.currentValue} / {goal.targetValue}</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center">
              <Target className="mx-auto h-8 w-8 text-muted-foreground/30" />
              <p className="mt-2 text-sm text-muted-foreground">No goals defined yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
