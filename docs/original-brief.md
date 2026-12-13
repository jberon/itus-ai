# The original brief

This is the brief I gave the AI coding agent to build this project, word for word. I pasted it in on December 19, 2025. Only the layout has been converted to Markdown so that it reads cleanly here. No words were changed.

For what came of it, see [How this was built](../README.md#how-this-was-built).

---

You are building an MVP of Itus AI: a multi-tenant workplace platform where employees chat with our platform about their work, and leaders get clear insight into what’s happening across the organization — without feeling invasive.\
Focus on product behavior, permissions, and UX. Choose whatever stack you think is best.

## 1. Product purpose

Itus AI helps organizations:\
Capture work happening across conversations\
Turn conversations into themes, insights, and action items\
Give leadership a high-level pulse without spying on employees\
This is not a generic chatbot. It is a workplace insight and task-clarification platform.

## 2. Core product areas

Build three distinct experiences:\
A. Employee App\
Chat interface (simple, fast, familiar)\
Personal insights\
Personal action items / tasks\
B. Insights Layer\
Transforms conversations into:\
Themes (topics)\
Weekly summaries\
Action items\
Supports both personal and organization-level views\
C. Admin Portal\
User & role management\
Org-level insights\
Governance & privacy controls\
Goals & KPI tracking\
Audit visibility

## 3. Users, orgs, and roles (must implement)

The app is multi-tenant (multiple organizations).\
Roles\
Employee\
Team Lead\
Admin\
Owner\
Permissions\
Employees:\
Can see only their own chats, insights, and tasks\
Team Leads:\
Can see aggregated insights for their team\
Cannot see raw message content unless explicitly enabled\
Admins:\
Can manage users, settings, dashboards\
See org-level aggregated insights\
Owner:\
Full control including org deletion and billing (billing can be stubbed)

## 4. Privacy & trust (non-negotiable)

Add a Privacy Mode toggle at the organization level:\
When ON:\
No admin or team lead can see raw message text\
Only aggregated insights, redacted snippets, and counts are shown\
UI must clearly state: “You are viewing aggregated data”\
When OFF:\
Admins may view limited excerpts for debugging/trust purposes\
All access is logged\
Include:\
Message retention setting (e.g., 30 / 60 / 90 days)\
Audit log for admin actions and analytics access

## 5. Chat behavior

The chat should:\
Feel like a workplace assistant, not a friend\
Help users:\
Clarify work\
Summarize discussions\
Identify next steps\
Answer questions using prior conversation context\
After each assistant response:\
Automatically extract:\
0–5 themes/topics\
0–3 action items\
Store them and link them to the user and org

## 6. Action items & tasks

Tasks have:\
Title\
Owner (default to the user)\
Status (open / in progress / done)\
Optional due date\
Users can edit and complete tasks\
Admins see task trends, not individual task content (unless allowed)

## 7. Insights & summaries

Personal insights\
Weekly summary of:\
What you worked on\
Key themes\
Open action items\
Suggested next steps\
Org-level insights (admin)\
Active users\
Conversations per day/week\
Top themes across the org\
Repeated blockers or risks\
Action items open vs completed\
Trend over time\
Insights should feel executive-readable, not verbose.

## 8. Goals & accountability (important)

Admins can define monthly organization goals, such as:\
“Reduce unresolved blockers”\
“Increase cross-team communication”\
“Close action items faster”\
Each goal has:\
Description\
KPI or target metric\
Current progress (derived from platform usage)\
Goals should appear:\
On the admin dashboard\
In insights summaries where relevant

## 9. Pages to build

Public\
Landing page (light marketing copy)\
Login / signup\
Employee\
Chat\
My Insights\
My Tasks\
Admin\
Overview dashboard\
Users & roles\
Goals\
Connectors (stub: Outlook, Slack, Drive — config only)\
Governance & privacy\
Dashboards (define which KPIs are visible)\
Audit log

## 10. Seed / demo mode

The app must include demo data so it feels alive on first launch:\
One sample organization\
Multiple users with different roles\
Sample conversations\
Extracted themes and tasks\
At least one org goal

## 11. UX principles

Clean, modern, calm\
Clear separation between Employee App and Admin Portal\
Explicit trust cues (privacy banners, tooltips)\
Avoid buzzwords\
Default to aggregation, not surveillance

## 12. Build approach

Build this incrementally:\
User/org/role system\
Chat experience\
Theme & task extraction\
Personal insights\
Admin insights\
Governance & audit layer\
Polish + demo data\
Do not over-engineer. Prioritize correctness, clarity, and trust.
