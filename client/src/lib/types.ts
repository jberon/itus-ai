import type { User } from "@shared/models/auth";

export interface UserWithMembership extends User {
  membership?: {
    id: number;
    orgId: number;
    role: "employee" | "team_lead" | "admin" | "owner";
    teamId: number | null;
    organization: {
      id: number;
      name: string;
      slug: string;
      privacyMode: boolean;
      messageRetentionDays: number;
    };
  };
}

export interface Organization {
  id: number;
  name: string;
  slug: string;
  privacyMode: boolean;
  messageRetentionDays: number;
  createdAt: string;
}

export interface Conversation {
  id: number;
  userId: string;
  orgId: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: number;
  conversationId: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface Theme {
  id: number;
  orgId: number;
  userId: string;
  conversationId: number | null;
  messageId: number | null;
  name: string;
  count: number;
  createdAt: string;
}

export interface ActionItem {
  id: number;
  orgId: number;
  userId: string;
  conversationId: number | null;
  messageId: number | null;
  title: string;
  status: "open" | "in_progress" | "done";
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface OrgGoal {
  id: number;
  orgId: number;
  title: string;
  description: string | null;
  targetMetric: string | null;
  targetValue: number | null;
  currentValue: number;
  month: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  orgId: number;
  userId: string;
  action: string;
  resource: string;
  resourceId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface OrgMember {
  id: number;
  userId: string;
  orgId: number;
  role: "employee" | "team_lead" | "admin" | "owner";
  teamId: number | null;
  createdAt: string;
  user?: User;
}

export interface Connector {
  id: number;
  orgId: number;
  type: string;
  name: string;
  enabled: boolean;
  config: Record<string, unknown> | null;
  createdAt: string;
}

export interface PersonalInsights {
  weeklyThemes: { name: string; count: number }[];
  openTasks: number;
  completedTasks: number;
  conversationsThisWeek: number;
  topActionItems: ActionItem[];
}

export interface OrgInsights {
  activeUsers: number;
  conversationsPerDay: { date: string; count: number }[];
  topThemes: { name: string; count: number }[];
  taskStats: { open: number; inProgress: number; done: number };
  trendData: { week: string; conversations: number; themes: number; tasks: number }[];
}
