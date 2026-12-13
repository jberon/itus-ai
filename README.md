<div align="center">

# ⚡ Itus AI

### Workplace intelligence, without the surveillance.

Itus AI turns everyday work conversations into themes, action items, and an organization-wide pulse.<br/>
Employee privacy is the default setting.

[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?logo=openai&logoColor=white)](https://platform.openai.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#license)

[Features](#features) · [How it works](#how-it-works) · [Quick start](#quick-start) · [Architecture](#architecture) · [API](#api-reference) · [Privacy](#privacy-model) · [How this was built](#how-this-was-built)

<img src="docs/screenshot-landing.jpg" alt="Itus AI landing page" width="900" />

</div>

> **About this repository:** This is an MVP of Itus AI's core product that co-founder Josh Beron built with AI coding agents in December 2025. The production platform the company ran on was built by co-founder and CTO Ari Bailey and is not included here. For the company's full story, see [itus-ai-documentation](https://github.com/jberon/itus-ai-documentation). The brief behind this build is under [How this was built](#how-this-was-built).

---

## Why Itus AI?

Leaders want to know what is slowing their teams down. Employees want to do good work without feeling watched. Most "workplace analytics" tools make employees pay for leadership's visibility.

Itus AI works differently:

- **Employees get a useful AI assistant first.** They chat to think through their work, and Itus pulls out tasks and recurring themes for them automatically.
- **Leaders get the signal, not the transcript.** Admin dashboards show aggregated themes, trends, and goal progress. With privacy mode on, which is the default, raw messages never leave the employee's own view.
- **Every sensitive action is logged.** An audit trail records who accessed what and when.

---

## Features

<table>
<tr>
<td width="33%" valign="top">

### 💬 Employee app
- Streaming AI chat (Server-Sent Events) powered by GPT-4o
- Automatic **action item** extraction from conversations
- Automatic **theme** detection (blockers, wins, ideas, and more)
- Personal **insights** page with weekly summaries
- **Task board** with status tracking

</td>
<td width="33%" valign="top">

### 📊 Insights layer
- Themes with sentiment and frequency
- Weekly roll-ups per person and per org
- Action items linked back to their source conversation
- Charts built with Recharts

</td>
<td width="33%" valign="top">

### 🛡️ Admin portal
- Organization **dashboard** with aggregated analytics
- **Users & roles**: Owner › Admin › Team Lead › Employee
- **Goals & KPIs** tracking
- **Connectors** management for integrations
- **Governance**: privacy mode and message retention
- Full **audit log**

</td>
</tr>
</table>

**Platform foundations:** multi-tenant organization isolation · single sign-on via OpenID Connect · PostgreSQL-backed sessions · light and dark mode · accessible UI built on shadcn/ui and Radix.

---

## How it works

```mermaid
flowchart LR
    E[👤 Employee] -->|chats| C[AI Chat<br/>GPT-4o, streamed]
    C --> X{Insight<br/>extraction}
    X -->|action items| T[Personal tasks]
    X -->|themes| P[Personal insights]
    P -->|aggregated only| A[📊 Admin dashboard]
    T -->|counts & progress| A
    A --> L[(Audit log)]
    G[🛡️ Privacy mode] -. blocks raw messages .-> A
```

1. **Chat.** An employee talks through their work with the assistant. Responses stream in real time.
2. **Extract.** After each reply, Itus identifies action items and themes and stores them against the conversation.
3. **Reflect.** The employee sees their own tasks, themes, and weekly summary.
4. **Aggregate.** Admins see organization-level patterns. In privacy mode they never see who said what.
5. **Govern.** Owners control privacy mode, retention, and roles. Every access is written to the audit log.

---

## Quick start

### Run on Replit (recommended)

1. Fork or import this repository into Replit.
2. Add a PostgreSQL database. Replit sets `DATABASE_URL` for you.
3. Enable the OpenAI AI integration, or set your own OpenAI keys (see below).
4. Add a `SESSION_SECRET` secret.
5. Click **Run**.

### Run locally

**Prerequisites:** Node.js 20+, PostgreSQL 16+, and an OpenAI API key.

```bash
git clone https://github.com/jberon/itus-ai.git
cd itus-ai
npm install

# Configure environment (see table below)
export DATABASE_URL="postgres://user:pass@localhost:5432/itus"
export SESSION_SECRET="a-long-random-string"
export AI_INTEGRATIONS_OPENAI_API_KEY="sk-..."
export AI_INTEGRATIONS_OPENAI_BASE_URL="https://api.openai.com/v1"

npm run db:push   # create tables
npm run dev       # http://localhost:5000
```

> **Note:** Sign-in uses Replit's OpenID Connect provider. To run fully outside Replit, swap the Passport strategy in `server/replit_integrations/auth` for your own OIDC provider (Okta, Auth0, Google Workspace, Entra ID, and so on).

### Environment variables

| Variable | Required | Description |
| --- | :---: | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SESSION_SECRET` | ✅ | Secret used to sign session cookies |
| `AI_INTEGRATIONS_OPENAI_API_KEY` | ✅ | OpenAI API key |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | ✅ | OpenAI-compatible base URL |
| `PORT` | | Server port (default `5000`) |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the API and Vite dev server with hot reload |
| `npm run build` | Build the client and bundle the server into `dist/` |
| `npm start` | Run the production build |
| `npm run check` | Type-check the whole project |
| `npm run db:push` | Sync the Drizzle schema to the database |

---

## Architecture

```
┌──────────────────────────────┐        ┌───────────────────────────────┐
│  React 18 + Vite (client/)   │  REST  │  Express + TypeScript (server)│
│  Wouter · TanStack Query     │ ─────▶ │  Passport OIDC · RBAC         │
│  shadcn/ui · Tailwind        │  SSE   │  Privacy & audit middleware   │
└──────────────────────────────┘ ◀───── └──────────────┬────────────────┘
                                                       │ Drizzle ORM
                         ┌─────────────────┐   ┌───────▼────────┐
                         │  OpenAI GPT-4o  │◀──│  PostgreSQL    │
                         └─────────────────┘   └────────────────┘
```

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Wouter, TanStack Query, Tailwind CSS, shadcn/ui, Radix UI, Recharts |
| Backend | Node.js, Express, TypeScript (ESM), Passport.js, express-session |
| Data | PostgreSQL, Drizzle ORM, Drizzle Kit, connect-pg-simple |
| AI | OpenAI GPT-4o (chat completions, streamed over SSE) |

### Project structure

```
client/src/
  components/          UI components and layouts
  pages/               Employee pages: chat, insights, tasks, landing
  pages/admin/         Dashboard, users, goals, connectors, governance, audit
  hooks/  lib/         Hooks, API client, utilities
server/
  routes.ts            REST API, role checks, privacy enforcement
  storage.ts           Data-access layer
  replit_integrations/ Auth, plus batch and image helpers
shared/
  schema.ts            Drizzle schema and Zod types shared by client and server
```

### Data model

| Table | Purpose |
| --- | --- |
| `organizations` | Tenant settings, including `privacy_mode` and `message_retention_days` |
| `org_members` | User ↔ organization membership with role |
| `teams` | Team groupings inside an organization |
| `conversations` / `messages` | Employee chat history (private to the author) |
| `themes` | Extracted topics with sentiment |
| `action_items` | Extracted tasks with status |
| `org_goals` | Goals and KPIs |
| `connectors` | Integration configuration |
| `audit_logs` | Record of every sensitive read and write |

---

## API reference

All endpoints live under `/api` and require an authenticated session. Admin endpoints also require the `admin` or `owner` role.

<details>
<summary><b>Employee endpoints</b></summary>

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/auth/user` | Current user, organization, and role |
| `GET` | `/api/conversations` | List your conversations |
| `POST` | `/api/conversations` | Start a conversation |
| `GET` | `/api/conversations/:id` | Get a conversation with its messages |
| `DELETE` | `/api/conversations/:id` | Delete a conversation |
| `POST` | `/api/conversations/:id/messages` | Send a message (streams the reply over SSE) |
| `GET` | `/api/tasks` | List your action items |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update a task's status or details |
| `GET` | `/api/insights/personal` | Your themes and weekly summary |

</details>

<details>
<summary><b>Admin endpoints</b></summary>

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/organization` | Organization settings |
| `PATCH` | `/api/admin/organization` | Update privacy mode, retention, and name |
| `GET` | `/api/admin/insights` | Aggregated organization insights (no raw messages) |
| `GET` | `/api/admin/members` | List members |
| `PATCH` | `/api/admin/members/:id` | Change a member's role |
| `GET` | `/api/admin/goals` | List goals |
| `POST` | `/api/admin/goals` | Create a goal |
| `DELETE` | `/api/admin/goals/:id` | Delete a goal |
| `GET` | `/api/admin/connectors` | List connectors |
| `POST` | `/api/admin/connectors/toggle` | Enable or disable a connector |
| `GET` | `/api/admin/audit-logs` | Read the audit trail |

</details>

---

## Privacy model

Privacy is enforced on the server, not just hidden in the UI.

| | Employee | Team Lead | Admin / Owner |
| --- | :---: | :---: | :---: |
| Own conversations and messages | ✅ | ✅ | ✅ |
| Own tasks and insights | ✅ | ✅ | ✅ |
| Aggregated org themes and trends | — | — | ✅ |
| Another person's raw messages | ❌ | ❌ | ❌ (privacy mode on) |
| Manage roles, goals, connectors | — | — | ✅ |
| Toggle privacy mode and retention | — | — | ✅ |
| View audit log | — | — | ✅ |

- **Privacy mode is on by default** for every new organization.
- **Retention defaults to 90 days** and is configurable per organization.
- **Tenant isolation:** every query is scoped to the caller's organization.
- **Auditability:** reads of organization data and all configuration changes are written to `audit_logs`.

---

## How this was built

I co-founded Itus AI, and I'm not a software engineer. I built this MVP in December 2025 by writing a product brief and directing an AI coding agent on Replit. A later pass with Claude added the license and tidied the repository.

- **The brief.** [`docs/original-brief.md`](docs/original-brief.md) is the brief, word for word, in about 600 words. It leaves the stack to the agent and spends its words on behavior, permissions and trust: four roles, a privacy mode that keeps raw messages away from leaders, message retention, and an audit log.
- **The build.** The agent chose the stack and kept its own working notes in [`replit.md`](replit.md) and [`design_guidelines.md`](design_guidelines.md).
- **The checks.** This is an MVP, and it has no automated tests yet. The privacy rules from the brief are enforced on the server, as described under [Privacy model](#privacy-model).

---

## Roadmap

- [ ] Slack, Microsoft Teams, and Jira connectors that ingest signals, not transcripts
- [ ] Team-level dashboards for team leads (the role exists; scoped views are next)
- [ ] Scheduled weekly digests by email
- [ ] Configurable theme taxonomies per organization
- [ ] Export of audit logs to a SIEM

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feature/my-change`
2. Make your change and run `npm run check`
3. Commit with a clear message and open a pull request

Please describe the problem you are solving and include screenshots for UI changes.

---

## License

Released under the [MIT License](LICENSE).

<div align="center">
<sub>Built with care for teams that want insight and trust at the same time.</sub>
</div>
