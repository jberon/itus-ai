import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Users, Shield, UserCog, Crown } from "lucide-react";
import type { OrgMember } from "@/lib/types";
import type { User } from "@shared/models/auth";

interface MemberWithUser extends OrgMember {
  user: User;
}

export default function AdminUsers() {
  const { toast } = useToast();

  const { data: members = [], isLoading } = useQuery<MemberWithUser[]>({
    queryKey: ["/api/admin/members"],
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ memberId, role }: { memberId: number; role: string }) =>
      apiRequest("PATCH", `/api/admin/members/${memberId}`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/members"] });
      toast({ title: "Role updated", description: "Member role has been changed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update role", variant: "destructive" });
    },
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "owner":
        return (
          <Badge className="gap-1 bg-chart-3/20 text-chart-3 hover:bg-chart-3/30">
            <Crown className="h-3 w-3" />
            Owner
          </Badge>
        );
      case "admin":
        return (
          <Badge className="gap-1 bg-chart-5/20 text-chart-5 hover:bg-chart-5/30">
            <Shield className="h-3 w-3" />
            Admin
          </Badge>
        );
      case "team_lead":
        return (
          <Badge className="gap-1 bg-chart-1/20 text-chart-1 hover:bg-chart-1/30">
            <UserCog className="h-3 w-3" />
            Team Lead
          </Badge>
        );
      default:
        return <Badge variant="secondary">Employee</Badge>;
    }
  };

  const roleStats = {
    total: members.length,
    owners: members.filter((m) => m.role === "owner").length,
    admins: members.filter((m) => m.role === "admin").length,
    teamLeads: members.filter((m) => m.role === "team_lead").length,
    employees: members.filter((m) => m.role === "employee").length,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          Users & Roles
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage organization members and their permissions.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {roleStats.total}
            </p>
            <p className="text-sm text-muted-foreground">Total Members</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold text-chart-5" style={{ fontVariantNumeric: "tabular-nums" }}>
              {roleStats.admins + roleStats.owners}
            </p>
            <p className="text-sm text-muted-foreground">Administrators</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold text-chart-1" style={{ fontVariantNumeric: "tabular-nums" }}>
              {roleStats.teamLeads}
            </p>
            <p className="text-sm text-muted-foreground">Team Leads</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {roleStats.employees}
            </p>
            <p className="text-sm text-muted-foreground">Employees</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            Organization Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : members.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id} data-testid={`member-row-${member.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={member.user?.profileImageUrl || undefined} />
                          <AvatarFallback>
                            {member.user?.firstName?.[0] || member.user?.email?.[0]?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">
                          {member.user?.firstName} {member.user?.lastName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.user?.email}
                    </TableCell>
                    <TableCell>{getRoleBadge(member.role)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(member.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {member.role !== "owner" && (
                        <Select
                          value={member.role}
                          onValueChange={(value) =>
                            updateRoleMutation.mutate({ memberId: member.id, role: value })
                          }
                        >
                          <SelectTrigger className="w-32" data-testid={`select-role-${member.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="employee">Employee</SelectItem>
                            <SelectItem value="team_lead">Team Lead</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-12 text-center">
              <Users className="mx-auto h-12 w-12 text-muted-foreground/30" />
              <h3 className="mt-4 text-lg font-medium">No members yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Invite team members to get started
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
