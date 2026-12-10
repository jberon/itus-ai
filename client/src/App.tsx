import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { EmployeeLayout } from "@/components/employee-layout";
import { AdminLayout } from "@/components/admin-layout";
import { Skeleton } from "@/components/ui/skeleton";

import Landing from "@/pages/landing";
import Chat from "@/pages/chat";
import Tasks from "@/pages/tasks";
import Insights from "@/pages/insights";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminGoals from "@/pages/admin/goals";
import AdminConnectors from "@/pages/admin/connectors";
import AdminGovernance from "@/pages/admin/governance";
import AdminAudit from "@/pages/admin/audit";
import NotFound from "@/pages/not-found";

import type { UserWithMembership } from "@/lib/types";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="space-y-4 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function EmployeeRoutes({ user }: { user: UserWithMembership }) {
  return (
    <EmployeeLayout user={user}>
      <Switch>
        <Route path="/chat" component={Chat} />
        <Route path="/chat/:id" component={Chat} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/insights" component={Insights} />
        <Route path="/">
          <Chat />
        </Route>
        <Route component={NotFound} />
      </Switch>
    </EmployeeLayout>
  );
}

function AdminRoutes({ user }: { user: UserWithMembership }) {
  return (
    <AdminLayout user={user}>
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/users" component={AdminUsers} />
        <Route path="/admin/goals" component={AdminGoals} />
        <Route path="/admin/connectors" component={AdminConnectors} />
        <Route path="/admin/governance" component={AdminGovernance} />
        <Route path="/admin/audit" component={AdminAudit} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function AuthenticatedApp() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Landing />;
  }

  const userWithMembership = user as UserWithMembership;
  const isAdmin = userWithMembership.membership?.role === "admin" || 
                  userWithMembership.membership?.role === "owner";
  const isAdminRoute = location.startsWith("/admin");

  if (isAdminRoute && isAdmin) {
    return <AdminRoutes user={userWithMembership} />;
  }

  return <EmployeeRoutes user={userWithMembership} />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="itus-ui-theme">
        <TooltipProvider>
          <AuthenticatedApp />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
