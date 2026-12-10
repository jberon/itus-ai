import { db } from "./db";
import { eq, and, desc, sql, gte, count, or } from "drizzle-orm";
import {
  organizations,
  orgMembers,
  teams,
  conversations,
  messages,
  themes,
  actionItems,
  orgGoals,
  auditLogs,
  connectors,
  type Organization,
  type InsertOrganization,
  type OrgMember,
  type InsertOrgMember,
  type Team,
  type InsertTeam,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type Theme,
  type InsertTheme,
  type ActionItem,
  type InsertActionItem,
  type OrgGoal,
  type InsertOrgGoal,
  type AuditLog,
  type InsertAuditLog,
  type Connector,
  type InsertConnector,
} from "@shared/schema";
import { users, type User } from "@shared/models/auth";

export interface IStorage {
  // Organizations
  getOrganization(id: number): Promise<Organization | undefined>;
  getOrganizationBySlug(slug: string): Promise<Organization | undefined>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  updateOrganization(id: number, data: Partial<Organization>): Promise<Organization | undefined>;

  // Org Members
  getOrgMember(userId: string, orgId: number): Promise<OrgMember | undefined>;
  getOrgMembersByOrg(orgId: number): Promise<(OrgMember & { user: User })[]>;
  createOrgMember(member: InsertOrgMember): Promise<OrgMember>;
  updateOrgMember(id: number, data: Partial<OrgMember>): Promise<OrgMember | undefined>;
  getUserMembership(userId: string): Promise<(OrgMember & { organization: Organization }) | undefined>;

  // Conversations
  getConversation(id: number): Promise<Conversation | undefined>;
  getConversationsByUser(userId: string, orgId: number): Promise<Conversation[]>;
  createConversation(conv: InsertConversation): Promise<Conversation>;
  updateConversation(id: number, data: Partial<Conversation>): Promise<Conversation | undefined>;
  deleteConversation(id: number): Promise<void>;

  // Messages
  getMessagesByConversation(conversationId: number): Promise<Message[]>;
  createMessage(msg: InsertMessage): Promise<Message>;

  // Themes
  getThemesByConversation(conversationId: number): Promise<Theme[]>;
  getThemesByUser(userId: string, orgId: number): Promise<Theme[]>;
  getThemesByOrg(orgId: number): Promise<{ name: string; count: number }[]>;
  createTheme(theme: InsertTheme): Promise<Theme>;

  // Action Items
  getActionItemsByUser(userId: string, orgId: number): Promise<ActionItem[]>;
  getActionItemsByOrg(orgId: number): Promise<ActionItem[]>;
  getActionItem(id: number): Promise<ActionItem | undefined>;
  createActionItem(item: InsertActionItem): Promise<ActionItem>;
  updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem | undefined>;

  // Goals
  getGoalsByOrg(orgId: number): Promise<OrgGoal[]>;
  createGoal(goal: InsertOrgGoal): Promise<OrgGoal>;
  updateGoal(id: number, data: Partial<OrgGoal>): Promise<OrgGoal | undefined>;
  deleteGoal(id: number): Promise<void>;

  // Audit Logs
  getAuditLogsByOrg(orgId: number): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // Connectors
  getConnectorsByOrg(orgId: number): Promise<Connector[]>;
  getConnectorByType(orgId: number, type: string): Promise<Connector | undefined>;
  upsertConnector(connector: InsertConnector): Promise<Connector>;

  // Stats
  getActiveUsersCount(orgId: number, days: number): Promise<number>;
  getConversationsPerDay(orgId: number, days: number): Promise<{ date: string; count: number }[]>;
  getTaskStats(orgId: number): Promise<{ open: number; inProgress: number; done: number }>;
}

export class DatabaseStorage implements IStorage {
  // Organizations
  async getOrganization(id: number): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org;
  }

  async getOrganizationBySlug(slug: string): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.slug, slug));
    return org;
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const [created] = await db.insert(organizations).values(org).returning();
    return created;
  }

  async updateOrganization(id: number, data: Partial<Organization>): Promise<Organization | undefined> {
    const [updated] = await db.update(organizations)
      .set(data)
      .where(eq(organizations.id, id))
      .returning();
    return updated;
  }

  // Org Members
  async getOrgMember(userId: string, orgId: number): Promise<OrgMember | undefined> {
    const [member] = await db.select().from(orgMembers)
      .where(and(eq(orgMembers.userId, userId), eq(orgMembers.orgId, orgId)));
    return member;
  }

  async getOrgMembersByOrg(orgId: number): Promise<(OrgMember & { user: User })[]> {
    const result = await db.select({
      member: orgMembers,
      user: users,
    }).from(orgMembers)
      .leftJoin(users, eq(orgMembers.userId, users.id))
      .where(eq(orgMembers.orgId, orgId))
      .orderBy(desc(orgMembers.createdAt));
    
    return result.map(r => ({ ...r.member, user: r.user! }));
  }

  async createOrgMember(member: InsertOrgMember): Promise<OrgMember> {
    const [created] = await db.insert(orgMembers).values(member).returning();
    return created;
  }

  async updateOrgMember(id: number, data: Partial<OrgMember>): Promise<OrgMember | undefined> {
    const [updated] = await db.update(orgMembers)
      .set(data)
      .where(eq(orgMembers.id, id))
      .returning();
    return updated;
  }

  async getUserMembership(userId: string): Promise<(OrgMember & { organization: Organization }) | undefined> {
    const result = await db.select({
      member: orgMembers,
      organization: organizations,
    }).from(orgMembers)
      .innerJoin(organizations, eq(orgMembers.orgId, organizations.id))
      .where(eq(orgMembers.userId, userId))
      .limit(1);
    
    if (result.length === 0) return undefined;
    return { ...result[0].member, organization: result[0].organization };
  }

  // Conversations
  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conv;
  }

  async getConversationsByUser(userId: string, orgId: number): Promise<Conversation[]> {
    return db.select().from(conversations)
      .where(and(eq(conversations.userId, userId), eq(conversations.orgId, orgId)))
      .orderBy(desc(conversations.updatedAt));
  }

  async createConversation(conv: InsertConversation): Promise<Conversation> {
    const [created] = await db.insert(conversations).values(conv).returning();
    return created;
  }

  async updateConversation(id: number, data: Partial<Conversation>): Promise<Conversation | undefined> {
    const [updated] = await db.update(conversations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(conversations.id, id))
      .returning();
    return updated;
  }

  async deleteConversation(id: number): Promise<void> {
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  // Messages
  async getMessagesByConversation(conversationId: number): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(msg: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(msg).returning();
    return created;
  }

  // Themes
  async getThemesByConversation(conversationId: number): Promise<Theme[]> {
    return db.select().from(themes)
      .where(eq(themes.conversationId, conversationId))
      .orderBy(desc(themes.count));
  }

  async getThemesByUser(userId: string, orgId: number): Promise<Theme[]> {
    return db.select().from(themes)
      .where(and(eq(themes.userId, userId), eq(themes.orgId, orgId)))
      .orderBy(desc(themes.count));
  }

  async getThemesByOrg(orgId: number): Promise<{ name: string; count: number }[]> {
    const result = await db.select({
      name: themes.name,
      count: sql<number>`SUM(${themes.count})::int`,
    }).from(themes)
      .where(eq(themes.orgId, orgId))
      .groupBy(themes.name)
      .orderBy(desc(sql`SUM(${themes.count})`))
      .limit(10);
    return result;
  }

  async createTheme(theme: InsertTheme): Promise<Theme> {
    const [created] = await db.insert(themes).values(theme).returning();
    return created;
  }

  // Action Items
  async getActionItemsByUser(userId: string, orgId: number): Promise<ActionItem[]> {
    return db.select().from(actionItems)
      .where(and(eq(actionItems.userId, userId), eq(actionItems.orgId, orgId)))
      .orderBy(desc(actionItems.createdAt));
  }

  async getActionItemsByOrg(orgId: number): Promise<ActionItem[]> {
    return db.select().from(actionItems)
      .where(eq(actionItems.orgId, orgId))
      .orderBy(desc(actionItems.createdAt));
  }

  async getActionItem(id: number): Promise<ActionItem | undefined> {
    const [item] = await db.select().from(actionItems).where(eq(actionItems.id, id));
    return item;
  }

  async createActionItem(item: InsertActionItem): Promise<ActionItem> {
    const [created] = await db.insert(actionItems).values(item).returning();
    return created;
  }

  async updateActionItem(id: number, data: Partial<ActionItem>): Promise<ActionItem | undefined> {
    const updateData = { ...data } as any;
    if (data.status === "done" && !data.completedAt) {
      updateData.completedAt = new Date();
    }
    const [updated] = await db.update(actionItems)
      .set(updateData)
      .where(eq(actionItems.id, id))
      .returning();
    return updated;
  }

  // Goals
  async getGoalsByOrg(orgId: number): Promise<OrgGoal[]> {
    return db.select().from(orgGoals)
      .where(eq(orgGoals.orgId, orgId))
      .orderBy(desc(orgGoals.month));
  }

  async createGoal(goal: InsertOrgGoal): Promise<OrgGoal> {
    const [created] = await db.insert(orgGoals).values(goal).returning();
    return created;
  }

  async updateGoal(id: number, data: Partial<OrgGoal>): Promise<OrgGoal | undefined> {
    const [updated] = await db.update(orgGoals)
      .set(data)
      .where(eq(orgGoals.id, id))
      .returning();
    return updated;
  }

  async deleteGoal(id: number): Promise<void> {
    await db.delete(orgGoals).where(eq(orgGoals.id, id));
  }

  // Audit Logs
  async getAuditLogsByOrg(orgId: number): Promise<AuditLog[]> {
    return db.select().from(auditLogs)
      .where(eq(auditLogs.orgId, orgId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(100);
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [created] = await db.insert(auditLogs).values(log).returning();
    return created;
  }

  // Connectors
  async getConnectorsByOrg(orgId: number): Promise<Connector[]> {
    return db.select().from(connectors)
      .where(eq(connectors.orgId, orgId));
  }

  async getConnectorByType(orgId: number, type: string): Promise<Connector | undefined> {
    const [conn] = await db.select().from(connectors)
      .where(and(eq(connectors.orgId, orgId), eq(connectors.type, type)));
    return conn;
  }

  async upsertConnector(connector: InsertConnector): Promise<Connector> {
    const existing = await this.getConnectorByType(connector.orgId, connector.type);
    if (existing) {
      const [updated] = await db.update(connectors)
        .set(connector)
        .where(eq(connectors.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(connectors).values(connector).returning();
    return created;
  }

  // Stats
  async getActiveUsersCount(orgId: number, days: number): Promise<number> {
    const since = new Date();
    since.setDate(since.getDate() - days);
    
    const result = await db.select({
      count: sql<number>`COUNT(DISTINCT ${conversations.userId})::int`,
    }).from(conversations)
      .where(and(
        eq(conversations.orgId, orgId),
        gte(conversations.createdAt, since)
      ));
    
    return result[0]?.count || 0;
  }

  async getConversationsPerDay(orgId: number, days: number): Promise<{ date: string; count: number }[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);
    
    const result = await db.select({
      date: sql<string>`DATE(${conversations.createdAt})::text`,
      count: sql<number>`COUNT(*)::int`,
    }).from(conversations)
      .where(and(
        eq(conversations.orgId, orgId),
        gte(conversations.createdAt, since)
      ))
      .groupBy(sql`DATE(${conversations.createdAt})`)
      .orderBy(sql`DATE(${conversations.createdAt})`);
    
    return result;
  }

  async getTaskStats(orgId: number): Promise<{ open: number; inProgress: number; done: number }> {
    const result = await db.select({
      status: actionItems.status,
      count: sql<number>`COUNT(*)::int`,
    }).from(actionItems)
      .where(eq(actionItems.orgId, orgId))
      .groupBy(actionItems.status);
    
    const stats = { open: 0, inProgress: 0, done: 0 };
    result.forEach(r => {
      if (r.status === "open") stats.open = r.count;
      if (r.status === "in_progress") stats.inProgress = r.count;
      if (r.status === "done") stats.done = r.count;
    });
    return stats;
  }
}

export const storage = new DatabaseStorage();
