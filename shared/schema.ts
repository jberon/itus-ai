import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, serial, timestamp, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models
export * from "./models/auth";

// ============================================
// ORGANIZATIONS
// ============================================
export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  privacyMode: boolean("privacy_mode").default(true).notNull(),
  messageRetentionDays: integer("message_retention_days").default(90).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
});

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;

// ============================================
// ORGANIZATION MEMBERS (with roles)
// ============================================
export const roleEnum = z.enum(["employee", "team_lead", "admin", "owner"]);
export type Role = z.infer<typeof roleEnum>;

export const orgMembers = pgTable("org_members", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("employee"),
  teamId: integer("team_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_org_members_user").on(table.userId),
  index("idx_org_members_org").on(table.orgId),
]);

export const insertOrgMemberSchema = createInsertSchema(orgMembers).omit({
  id: true,
  createdAt: true,
});

export type OrgMember = typeof orgMembers.$inferSelect;
export type InsertOrgMember = z.infer<typeof insertOrgMemberSchema>;

// ============================================
// TEAMS
// ============================================
export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  leaderId: varchar("leader_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
});

export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;

// ============================================
// CONVERSATIONS (per user, per org)
// ============================================
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: text("title").notNull().default("New Conversation"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_conversations_user").on(table.userId),
  index("idx_conversations_org").on(table.orgId),
]);

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

// ============================================
// MESSAGES
// ============================================
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_messages_conversation").on(table.conversationId),
]);

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// ============================================
// THEMES (extracted from conversations)
// ============================================
export const themes = pgTable("themes", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull(),
  conversationId: integer("conversation_id").references(() => conversations.id, { onDelete: "cascade" }),
  messageId: integer("message_id").references(() => messages.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  count: integer("count").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_themes_org").on(table.orgId),
  index("idx_themes_user").on(table.userId),
]);

export const insertThemeSchema = createInsertSchema(themes).omit({
  id: true,
  createdAt: true,
});

export type Theme = typeof themes.$inferSelect;
export type InsertTheme = z.infer<typeof insertThemeSchema>;

// ============================================
// ACTION ITEMS / TASKS
// ============================================
export const taskStatusEnum = z.enum(["open", "in_progress", "done"]);
export type TaskStatus = z.infer<typeof taskStatusEnum>;

export const actionItems = pgTable("action_items", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull(),
  conversationId: integer("conversation_id").references(() => conversations.id, { onDelete: "cascade" }),
  messageId: integer("message_id").references(() => messages.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  status: text("status").notNull().default("open"),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_action_items_org").on(table.orgId),
  index("idx_action_items_user").on(table.userId),
]);

export const insertActionItemSchema = createInsertSchema(actionItems).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type ActionItem = typeof actionItems.$inferSelect;
export type InsertActionItem = z.infer<typeof insertActionItemSchema>;

// ============================================
// ORGANIZATION GOALS
// ============================================
export const orgGoals = pgTable("org_goals", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  targetMetric: text("target_metric"),
  targetValue: integer("target_value"),
  currentValue: integer("current_value").default(0),
  month: text("month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_org_goals_org").on(table.orgId),
]);

export const insertOrgGoalSchema = createInsertSchema(orgGoals).omit({
  id: true,
  createdAt: true,
});

export type OrgGoal = typeof orgGoals.$inferSelect;
export type InsertOrgGoal = z.infer<typeof insertOrgGoalSchema>;

// ============================================
// AUDIT LOG
// ============================================
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull(),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  resourceId: text("resource_id"),
  details: jsonb("details"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_audit_logs_org").on(table.orgId),
  index("idx_audit_logs_user").on(table.userId),
]);

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// ============================================
// CONNECTORS (stub for external integrations)
// ============================================
export const connectors = pgTable("connectors", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  name: text("name").notNull(),
  enabled: boolean("enabled").default(false).notNull(),
  config: jsonb("config"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertConnectorSchema = createInsertSchema(connectors).omit({
  id: true,
  createdAt: true,
});

export type Connector = typeof connectors.$inferSelect;
export type InsertConnector = z.infer<typeof insertConnectorSchema>;

// ============================================
// RELATIONS
// ============================================
export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(orgMembers),
  teams: many(teams),
  conversations: many(conversations),
  themes: many(themes),
  actionItems: many(actionItems),
  goals: many(orgGoals),
  auditLogs: many(auditLogs),
  connectors: many(connectors),
}));

export const orgMembersRelations = relations(orgMembers, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgMembers.orgId],
    references: [organizations.id],
  }),
  team: one(teams, {
    fields: [orgMembers.teamId],
    references: [teams.id],
  }),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [teams.orgId],
    references: [organizations.id],
  }),
  members: many(orgMembers),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [conversations.orgId],
    references: [organizations.id],
  }),
  messages: many(messages),
  themes: many(themes),
  actionItems: many(actionItems),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const themesRelations = relations(themes, ({ one }) => ({
  organization: one(organizations, {
    fields: [themes.orgId],
    references: [organizations.id],
  }),
  conversation: one(conversations, {
    fields: [themes.conversationId],
    references: [conversations.id],
  }),
  message: one(messages, {
    fields: [themes.messageId],
    references: [messages.id],
  }),
}));

export const actionItemsRelations = relations(actionItems, ({ one }) => ({
  organization: one(organizations, {
    fields: [actionItems.orgId],
    references: [organizations.id],
  }),
  conversation: one(conversations, {
    fields: [actionItems.conversationId],
    references: [conversations.id],
  }),
  message: one(messages, {
    fields: [actionItems.messageId],
    references: [messages.id],
  }),
}));

export const orgGoalsRelations = relations(orgGoals, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgGoals.orgId],
    references: [organizations.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  organization: one(organizations, {
    fields: [auditLogs.orgId],
    references: [organizations.id],
  }),
}));

export const connectorsRelations = relations(connectors, ({ one }) => ({
  organization: one(organizations, {
    fields: [connectors.orgId],
    references: [organizations.id],
  }),
}));
