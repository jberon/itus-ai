import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  Lightbulb, 
  MessageSquare, 
  CheckSquare, 
  TrendingUp,
  Calendar,
  Tag
} from "lucide-react";
import type { PersonalInsights, ActionItem } from "@/lib/types";

export default function Insights() {
  const { data: insights, isLoading } = useQuery<PersonalInsights>({
    queryKey: ["/api/insights/personal"],
  });

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl py-8 px-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="mt-8 h-64" />
      </div>
    );
  }

  const totalTasks = (insights?.openTasks || 0) + (insights?.completedTasks || 0);
  const completionRate = totalTasks > 0 ? Math.round((insights?.completedTasks || 0) / totalTasks * 100) : 0;

  return (
    <div className="container mx-auto max-w-4xl py-8 px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          My Insights
        </h1>
        <p className="mt-1 text-muted-foreground">
          Your weekly summary and personal analytics.
        </p>
      </div>

      <Card className="mb-8 border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5" />
            This Week's Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center">
              <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                {insights?.conversationsThisWeek || 0}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Conversations</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                {insights?.weeklyThemes?.length || 0}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Topics Covered</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                {insights?.openTasks || 0}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Open Tasks</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-semibold text-chart-2" style={{ fontVariantNumeric: "tabular-nums" }}>
                {insights?.completedTasks || 0}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Completed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Tag className="h-4 w-4" />
              Key Themes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {insights?.weeklyThemes && insights.weeklyThemes.length > 0 ? (
              <div className="space-y-3">
                {insights.weeklyThemes.slice(0, 5).map((theme, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{theme.name}</span>
                        <span className="text-xs text-muted-foreground">{theme.count} mentions</span>
                      </div>
                      <Progress 
                        value={(theme.count / Math.max(...insights.weeklyThemes.map(t => t.count))) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Lightbulb className="mx-auto h-8 w-8 text-muted-foreground/30" />
                <p className="mt-2 text-sm text-muted-foreground">No themes extracted yet</p>
                <p className="text-xs text-muted-foreground">Start chatting to see themes appear here</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Task Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Completion Rate</span>
                  <span className="text-2xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {completionRate}%
                  </span>
                </div>
                <Progress value={completionRate} className="h-3" />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="rounded-lg border bg-muted/50 p-3 text-center">
                  <p className="text-2xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {insights?.openTasks || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Open</p>
                </div>
                <div className="rounded-lg border bg-chart-2/10 p-3 text-center">
                  <p className="text-2xl font-semibold text-chart-2" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {insights?.completedTasks || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Done</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckSquare className="h-4 w-4" />
            Top Action Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          {insights?.topActionItems && insights.topActionItems.length > 0 ? (
            <div className="space-y-3">
              {insights.topActionItems.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                  data-testid={`insight-task-${item.id}`}
                >
                  <CheckSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 text-sm">{item.title}</span>
                  <Badge
                    variant={item.status === "done" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {item.status.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <CheckSquare className="mx-auto h-8 w-8 text-muted-foreground/30" />
              <p className="mt-2 text-sm text-muted-foreground">No action items yet</p>
              <p className="text-xs text-muted-foreground">Action items will appear here as you chat</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6 bg-muted/30">
        <CardContent className="p-6">
          <h3 className="font-semibold">Suggested Next Steps</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              Review your open tasks and prioritize the most important ones
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              Focus on themes that appear frequently in your conversations
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              Schedule time to complete any overdue action items
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
