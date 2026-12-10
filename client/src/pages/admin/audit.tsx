import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, User, Settings, Eye, Shield, Users, Target } from "lucide-react";
import type { AuditLog } from "@/lib/types";

export default function AdminAudit() {
  const { data: logs = [], isLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/admin/audit-logs"],
  });

  const getActionIcon = (action: string) => {
    if (action.includes("view") || action.includes("access")) {
      return <Eye className="h-4 w-4" />;
    }
    if (action.includes("user") || action.includes("member")) {
      return <Users className="h-4 w-4" />;
    }
    if (action.includes("privacy") || action.includes("governance")) {
      return <Shield className="h-4 w-4" />;
    }
    if (action.includes("goal")) {
      return <Target className="h-4 w-4" />;
    }
    if (action.includes("settings")) {
      return <Settings className="h-4 w-4" />;
    }
    return <FileText className="h-4 w-4" />;
  };

  const getActionBadge = (action: string) => {
    if (action.includes("create") || action.includes("add")) {
      return <Badge className="bg-chart-2/20 text-chart-2 hover:bg-chart-2/30">Create</Badge>;
    }
    if (action.includes("update") || action.includes("change")) {
      return <Badge className="bg-chart-1/20 text-chart-1 hover:bg-chart-1/30">Update</Badge>;
    }
    if (action.includes("delete") || action.includes("remove")) {
      return <Badge className="bg-destructive/20 text-destructive hover:bg-destructive/30">Delete</Badge>;
    }
    if (action.includes("view") || action.includes("access")) {
      return <Badge variant="secondary">View</Badge>;
    }
    return <Badge variant="secondary">Action</Badge>;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          Audit Log
        </h1>
        <p className="mt-1 text-muted-foreground">
          Track all administrative actions and data access for compliance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {logs.length}
            </p>
            <p className="text-sm text-muted-foreground">Total Events</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {logs.filter((l) => {
                const today = new Date().toDateString();
                return new Date(l.createdAt).toDateString() === today;
              }).length}
            </p>
            <p className="text-sm text-muted-foreground">Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {new Set(logs.map((l) => l.userId)).size}
            </p>
            <p className="text-sm text-muted-foreground">Unique Users</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : logs.length > 0 ? (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => {
                    const { date, time } = formatTimestamp(log.createdAt);
                    return (
                      <TableRow key={log.id} data-testid={`audit-log-${log.id}`}>
                        <TableCell>
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                            {getActionIcon(log.action)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{log.action}</p>
                            {log.details && (
                              <p className="text-xs text-muted-foreground">
                                {JSON.stringify(log.details).slice(0, 50)}
                                {JSON.stringify(log.details).length > 50 && "..."}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm">{log.resource}</p>
                            {log.resourceId && (
                              <p className="text-xs text-muted-foreground">ID: {log.resourceId}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{getActionBadge(log.action)}</TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm">{date}</p>
                            <p className="text-xs text-muted-foreground">{time}</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="py-12 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/30" />
              <h3 className="mt-4 text-lg font-medium">No audit logs yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Administrative actions will be logged here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardContent className="p-6">
          <h3 className="font-semibold">What's Logged</h3>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              User role changes
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Privacy mode toggles
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Retention policy changes
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Goal creation and updates
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Connector configuration
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Admin dashboard access
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
