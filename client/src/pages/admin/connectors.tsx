import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link2, Mail, MessageSquare, FolderOpen, Check, X, Hash, HardDrive } from "lucide-react";
import type { Connector } from "@/lib/types";

const connectorTypes = [
  {
    type: "outlook",
    name: "Microsoft Outlook",
    description: "Sync emails and calendar events from Outlook",
    icon: Mail,
    iconColor: "text-[#0078d4]",
  },
  {
    type: "slack",
    name: "Slack",
    description: "Import conversations from Slack channels",
    icon: Hash,
    iconColor: "text-[#4a154b]",
  },
  {
    type: "google_drive",
    name: "Google Drive",
    description: "Access and analyze documents from Drive",
    icon: HardDrive,
    iconColor: "text-[#4285f4]",
  },
];

export default function AdminConnectors() {
  const { toast } = useToast();

  const { data: connectors = [], isLoading } = useQuery<Connector[]>({
    queryKey: ["/api/admin/connectors"],
  });

  const toggleConnectorMutation = useMutation({
    mutationFn: ({ type, enabled }: { type: string; enabled: boolean }) =>
      apiRequest("POST", "/api/admin/connectors/toggle", { type, enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/connectors"] });
      toast({ title: "Connector updated", description: "Connector status has been changed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update connector", variant: "destructive" });
    },
  });

  const getConnectorStatus = (type: string) => {
    const connector = connectors.find((c) => c.type === type);
    return connector?.enabled ?? false;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          Connectors
        </h1>
        <p className="mt-1 text-muted-foreground">
          Connect external tools to enhance your workplace insights.
        </p>
      </div>

      <Card className="border-dashed bg-muted/30">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-chart-3/20">
              <Link2 className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <h3 className="font-semibold">Connector Configuration</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                These connectors are currently in preview mode. Toggle them to enable 
                integration with external services. Full configuration will be available soon.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {connectorTypes.map((connectorType) => {
            const isEnabled = getConnectorStatus(connectorType.type);
            const Icon = connectorType.icon;
            return (
              <Card key={connectorType.type} data-testid={`connector-${connectorType.type}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                      <Icon className={`h-6 w-6 ${connectorType.iconColor}`} />
                    </div>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={(checked) =>
                        toggleConnectorMutation.mutate({
                          type: connectorType.type,
                          enabled: checked,
                        })
                      }
                      data-testid={`switch-connector-${connectorType.type}`}
                    />
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{connectorType.name}</h3>
                      <Badge variant={isEnabled ? "default" : "secondary"} className="text-xs">
                        {isEnabled ? (
                          <>
                            <Check className="mr-1 h-3 w-3" />
                            Enabled
                          </>
                        ) : (
                          "Disabled"
                        )}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {connectorType.description}
                    </p>
                  </div>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!isEnabled}
                      data-testid={`button-configure-${connectorType.type}`}
                    >
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-dashed p-4 opacity-50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Gmail</p>
                <p className="text-xs text-muted-foreground">Coming soon</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-dashed p-4 opacity-50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Microsoft Teams</p>
                <p className="text-xs text-muted-foreground">Coming soon</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-dashed p-4 opacity-50">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <FolderOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Dropbox</p>
                <p className="text-xs text-muted-foreground">Coming soon</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
