import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replit_integrations/auth/replitAuth";
import { authStorage } from "./replit_integrations/auth/storage";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Middleware to get user and org context
async function withUserContext(req: any, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const membership = await storage.getUserMembership(userId);
    if (!membership) {
      return res.status(403).json({ error: "No organization membership found" });
    }

    req.userId = userId;
    req.orgId = membership.organization.id;
    req.membership = membership;
    req.privacyMode = membership.organization.privacyMode;
    next();
  } catch (error) {
    console.error("Error in user context middleware:", error);
    res.status(500).json({ error: "Server error" });
  }
}

// Middleware to require admin role
function requireAdmin(req: any, res: Response, next: NextFunction) {
  const role = req.membership?.role;
  if (role !== "admin" && role !== "owner") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication first (required for isAuthenticated middleware)
  await setupAuth(app);

  // ===============================================
  // AUTH ROUTES (override to include membership)
  // ===============================================
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get membership with org details
      const membership = await storage.getUserMembership(userId);
      
      // If no membership, create default org and membership
      if (!membership) {
        // Check if there's a default org, or create one
        let org = await storage.getOrganizationBySlug("default");
        if (!org) {
          org = await storage.createOrganization({
            name: "My Organization",
            slug: "default",
            privacyMode: true,
            messageRetentionDays: 90,
          });
        }
        
        // Create membership as owner
        await storage.createOrgMember({
          userId,
          orgId: org.id,
          role: "owner",
        });
        
        const newMembership = await storage.getUserMembership(userId);
        return res.json({ ...user, membership: newMembership });
      }

      res.json({ ...user, membership });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ===============================================
  // CONVERSATIONS (user-scoped)
  // ===============================================
  app.get("/api/conversations", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const conversations = await storage.getConversationsByUser(req.userId, req.orgId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/conversations/:id", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const conversation = await storage.getConversation(id);
      
      if (!conversation || conversation.userId !== req.userId) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      const messages = await storage.getMessagesByConversation(id);
      const themes = await storage.getThemesByConversation(id);
      const actionItems = await storage.getActionItemsByUser(req.userId, req.orgId);
      const convActionItems = actionItems.filter(a => a.conversationId === id);

      res.json({ ...conversation, messages, themes, actionItems: convActionItems });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.post("/api/conversations", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const { title } = req.body;
      const conversation = await storage.createConversation({
        userId: req.userId,
        orgId: req.orgId,
        title: title || "New Chat",
      });
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  app.delete("/api/conversations/:id", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const conversation = await storage.getConversation(id);
      
      if (!conversation || conversation.userId !== req.userId) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      await storage.deleteConversation(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  // Send message with AI response (streaming)
  app.post("/api/conversations/:id/messages", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const conversation = await storage.getConversation(conversationId);

      if (!conversation || conversation.userId !== req.userId) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      const { content } = req.body;

      // Save user message
      await storage.createMessage({
        conversationId,
        role: "user",
        content,
      });

      // Get conversation history
      const messages = await storage.getMessagesByConversation(conversationId);
      const chatMessages = [
        {
          role: "system" as const,
          content: `You are a helpful workplace assistant for Itus AI. Help the user with their work-related questions, tasks, and discussions. Be professional, concise, and helpful. When you identify action items or tasks from the conversation, mention them clearly. When you notice recurring themes or topics, acknowledge them.`,
        },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      // Stream response
      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: chatMessages,
        stream: true,
        max_completion_tokens: 2048,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      // Save assistant message
      const assistantMessage = await storage.createMessage({
        conversationId,
        role: "assistant",
        content: fullResponse,
      });

      // Extract themes and action items using AI
      try {
        const extractionResponse = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: `Analyze the following conversation message and extract:
1. themes: Key topics or themes discussed (1-3 words each, max 3 themes)
2. actionItems: Any action items or tasks mentioned (clear, concise titles, max 3)

Respond in JSON format only:
{"themes": ["theme1", "theme2"], "actionItems": ["task1", "task2"]}

If no themes or action items found, use empty arrays.`,
            },
            {
              role: "user",
              content: `User message: ${content}\n\nAssistant response: ${fullResponse}`,
            },
          ],
          response_format: { type: "json_object" },
          max_tokens: 200,
        });

        const extracted = JSON.parse(extractionResponse.choices[0]?.message?.content || "{}");

        // Save themes
        if (extracted.themes && Array.isArray(extracted.themes)) {
          for (const themeName of extracted.themes) {
            if (themeName && typeof themeName === "string") {
              await storage.createTheme({
                orgId: req.orgId,
                userId: req.userId,
                conversationId,
                messageId: assistantMessage.id,
                name: themeName.trim(),
                count: 1,
              });
            }
          }
        }

        // Save action items
        if (extracted.actionItems && Array.isArray(extracted.actionItems)) {
          for (const itemTitle of extracted.actionItems) {
            if (itemTitle && typeof itemTitle === "string") {
              await storage.createActionItem({
                orgId: req.orgId,
                userId: req.userId,
                conversationId,
                messageId: assistantMessage.id,
                title: itemTitle.trim(),
                status: "open",
              });
            }
          }
        }
      } catch (extractError) {
        console.error("Error extracting themes/tasks:", extractError);
      }

      // Update conversation title if it's the first message
      if (messages.length === 1) {
        const titleWords = content.split(" ").slice(0, 5).join(" ");
        await storage.updateConversation(conversationId, {
          title: titleWords + (content.length > titleWords.length ? "..." : ""),
        });
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });

  // ===============================================
  // TASKS (user-scoped)
  // ===============================================
  app.get("/api/tasks", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const tasks = await storage.getActionItemsByUser(req.userId, req.orgId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const { title, dueDate } = req.body;
      const task = await storage.createActionItem({
        orgId: req.orgId,
        userId: req.userId,
        title,
        status: "open",
        dueDate: dueDate ? new Date(dueDate) : undefined,
      });
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.getActionItem(id);
      
      if (!task || task.userId !== req.userId) {
        return res.status(404).json({ error: "Task not found" });
      }

      const updated = await storage.updateActionItem(id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  // ===============================================
  // PERSONAL INSIGHTS
  // ===============================================
  app.get("/api/insights/personal", isAuthenticated, withUserContext, async (req: any, res) => {
    try {
      const themes = await storage.getThemesByUser(req.userId, req.orgId);
      const tasks = await storage.getActionItemsByUser(req.userId, req.orgId);
      const conversations = await storage.getConversationsByUser(req.userId, req.orgId);

      // Calculate weekly stats
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const weeklyConversations = conversations.filter(
        c => new Date(c.createdAt) >= oneWeekAgo
      );

      // Aggregate themes
      const themeMap = new Map<string, number>();
      themes.forEach(t => {
        themeMap.set(t.name, (themeMap.get(t.name) || 0) + t.count);
      });
      const weeklyThemes = Array.from(themeMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const openTasks = tasks.filter(t => t.status !== "done").length;
      const completedTasks = tasks.filter(t => t.status === "done").length;
      const topActionItems = tasks.filter(t => t.status !== "done").slice(0, 5);

      res.json({
        weeklyThemes,
        openTasks,
        completedTasks,
        conversationsThisWeek: weeklyConversations.length,
        topActionItems,
      });
    } catch (error) {
      console.error("Error fetching personal insights:", error);
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  // ===============================================
  // ADMIN ROUTES
  // ===============================================
  
  // Get organization details
  app.get("/api/admin/organization", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const org = await storage.getOrganization(req.orgId);
      
      // Log access
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "view_organization",
        resource: "organization",
        resourceId: String(req.orgId),
      });

      res.json(org);
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ error: "Failed to fetch organization" });
    }
  });

  // Update organization settings
  app.patch("/api/admin/organization", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const { privacyMode, messageRetentionDays } = req.body;
      const updated = await storage.updateOrganization(req.orgId, {
        privacyMode,
        messageRetentionDays,
      });

      // Log change
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "update_organization_settings",
        resource: "organization",
        resourceId: String(req.orgId),
        details: { privacyMode, messageRetentionDays },
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating organization:", error);
      res.status(500).json({ error: "Failed to update organization" });
    }
  });

  // Get org insights - PRIVACY: Only returns aggregated data, never raw messages
  app.get("/api/admin/insights", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      // Always return aggregated data only (counts and theme names)
      // This respects privacy mode by design - no raw message content is ever exposed
      const activeUsers = await storage.getActiveUsersCount(req.orgId, 7);
      const conversationsPerDay = await storage.getConversationsPerDay(req.orgId, 7);
      const topThemes = await storage.getThemesByOrg(req.orgId);
      const taskStats = await storage.getTaskStats(req.orgId);

      // Log access with privacy mode status
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "view_org_insights",
        resource: "insights",
        details: { privacyMode: req.privacyMode, dataType: "aggregated_only" },
      });

      res.json({
        activeUsers,
        conversationsPerDay,
        topThemes,
        taskStats,
        privacyMode: req.privacyMode, // Include in response for UI indicators
      });
    } catch (error) {
      console.error("Error fetching org insights:", error);
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  // Get org members
  app.get("/api/admin/members", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const members = await storage.getOrgMembersByOrg(req.orgId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching members:", error);
      res.status(500).json({ error: "Failed to fetch members" });
    }
  });

  // Update member role
  app.patch("/api/admin/members/:id", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const { role } = req.body;

      const updated = await storage.updateOrgMember(id, { role });

      // Log change
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "change_member_role",
        resource: "member",
        resourceId: String(id),
        details: { newRole: role },
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating member:", error);
      res.status(500).json({ error: "Failed to update member" });
    }
  });

  // Goals
  app.get("/api/admin/goals", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const goals = await storage.getGoalsByOrg(req.orgId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/admin/goals", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const goal = await storage.createGoal({
        orgId: req.orgId,
        ...req.body,
      });

      // Log creation
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "create_goal",
        resource: "goal",
        resourceId: String(goal.id),
        details: { title: goal.title },
      });

      res.status(201).json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(500).json({ error: "Failed to create goal" });
    }
  });

  app.delete("/api/admin/goals/:id", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteGoal(id);

      // Log deletion
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "delete_goal",
        resource: "goal",
        resourceId: String(id),
      });

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting goal:", error);
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // Connectors
  app.get("/api/admin/connectors", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const connectors = await storage.getConnectorsByOrg(req.orgId);
      res.json(connectors);
    } catch (error) {
      console.error("Error fetching connectors:", error);
      res.status(500).json({ error: "Failed to fetch connectors" });
    }
  });

  app.post("/api/admin/connectors/toggle", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const { type, enabled } = req.body;
      const connector = await storage.upsertConnector({
        orgId: req.orgId,
        type,
        name: type.charAt(0).toUpperCase() + type.slice(1).replace("_", " "),
        enabled,
      });

      // Log change
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: enabled ? "enable_connector" : "disable_connector",
        resource: "connector",
        resourceId: String(connector.id),
        details: { type },
      });

      res.json(connector);
    } catch (error) {
      console.error("Error toggling connector:", error);
      res.status(500).json({ error: "Failed to toggle connector" });
    }
  });

  // Audit logs
  app.get("/api/admin/audit-logs", isAuthenticated, withUserContext, requireAdmin, async (req: any, res) => {
    try {
      const logs = await storage.getAuditLogsByOrg(req.orgId);

      // Log access to audit logs
      await storage.createAuditLog({
        orgId: req.orgId,
        userId: req.userId,
        action: "view_audit_logs",
        resource: "audit_logs",
      });

      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  return httpServer;
}
