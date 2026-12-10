import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Shield, Eye, Clock, AlertTriangle, Check, Lock } from "lucide-react";
import type { Organization } from "@/lib/types";

export default function AdminGovernance() {
  const { toast } = useToast();

  const { data: org, isLoading } = useQuery<Organization>({
    queryKey: ["/api/admin/organization"],
  });

  const updateOrgMutation = useMutation({
    mutationFn: (data: { privacyMode?: boolean; messageRetentionDays?: number }) =>
      apiRequest("PATCH", "/api/admin/organization", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/organization"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Settings updated", description: "Organization settings have been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update settings", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          Governance & Privacy
        </h1>
        <p className="mt-1 text-muted-foreground">
          Configure privacy controls and data governance policies.
        </p>
      </div>

      <Card className="border-2 border-chart-2/30 bg-chart-2/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-5 w-5 text-chart-2" />
            Privacy Mode
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Label htmlFor="privacy-mode" className="text-base font-medium">
                  Enable Privacy Mode
                </Label>
                <Badge 
                  variant={org?.privacyMode ? "default" : "secondary"}
                  className={org?.privacyMode ? "bg-chart-2 hover:bg-chart-2/90" : ""}
                >
                  {org?.privacyMode ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                When enabled, no admin or team lead can see raw message text. 
                Only aggregated insights, redacted snippets, and counts are shown.
              </p>
            </div>
            <Switch
              id="privacy-mode"
              checked={org?.privacyMode ?? true}
              onCheckedChange={(checked) => updateOrgMutation.mutate({ privacyMode: checked })}
              data-testid="switch-privacy-mode"
            />
          </div>

          <div className="rounded-lg border bg-background p-4">
            <h4 className="text-sm font-medium">What this means:</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                {org?.privacyMode ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-chart-2" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chart-4" />
                )}
                <span>
                  {org?.privacyMode
                    ? "Admins and team leads can only view aggregated data"
                    : "Admins may view limited message excerpts for debugging"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                {org?.privacyMode ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-chart-2" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chart-4" />
                )}
                <span>
                  {org?.privacyMode
                    ? "UI clearly indicates when viewing aggregated data"
                    : "All access to message content is logged in audit trail"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span>Employees can always see their own messages</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-5 w-5" />
            Data Retention
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Label htmlFor="retention" className="text-base font-medium">
                Message Retention Period
              </Label>
              <p className="mt-1 text-sm text-muted-foreground">
                Messages older than this period will be automatically deleted.
                Aggregated insights and themes are preserved.
              </p>
            </div>
            <Select
              value={String(org?.messageRetentionDays || 90)}
              onValueChange={(value) =>
                updateOrgMutation.mutate({ messageRetentionDays: parseInt(value) })
              }
            >
              <SelectTrigger className="w-40" data-testid="select-retention">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="60">60 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
                <SelectItem value="180">180 days</SelectItem>
                <SelectItem value="365">1 year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Current Setting</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Messages are retained for <strong>{org?.messageRetentionDays || 90} days</strong>. 
              After this period, raw message content is permanently deleted.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Compliance Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg border p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-2/10">
                <Check className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h4 className="font-medium">Audit Logging</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  All admin actions and data access are logged with timestamps.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-2/10">
                <Check className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h4 className="font-medium">Role-Based Access</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  Permissions are enforced based on user roles (Employee, Team Lead, Admin, Owner).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-2/10">
                <Check className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h4 className="font-medium">Data Aggregation</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  Org-level insights show aggregated data, not individual messages.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-2/10">
                <Check className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h4 className="font-medium">Secure Authentication</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  SSO integration with enterprise identity providers.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
