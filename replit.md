# Itus AI - Workplace Intelligence Platform

## Overview

Itus AI is a multi-tenant workplace platform that helps organizations capture work insights from employee conversations, transform them into actionable themes and tasks, and provide leadership with organizational visibility while respecting employee privacy. The platform serves three distinct experiences: an Employee App (chat, personal insights, tasks), an Insights Layer (themes, summaries, action items), and an Admin Portal (user management, org-level insights, governance).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens following Linear + shadcn patterns
- **Build Tool**: Vite with custom plugins for Replit environment

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful endpoints under `/api/*` prefix
- **Authentication**: Replit OpenID Connect (OIDC) integration with Passport.js
- **Session Management**: PostgreSQL-backed sessions via connect-pg-simple
- **AI Integration**: OpenAI API via Replit AI Integrations for chat and image generation

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for schema management (`drizzle-kit push`)

### Multi-tenancy & Authorization
- **Organizations**: Each organization is isolated with its own members, teams, and data
- **Role Hierarchy**: Owner > Admin > Team Lead > Employee
- **Permission Enforcement**: Middleware-based role checking on routes
- **Privacy Mode**: Organization-level toggle that restricts raw message visibility to aggregated data only

### Project Structure
```
client/src/          # React frontend
  components/        # UI components and layouts
  pages/             # Route components
  hooks/             # Custom React hooks
  lib/               # Utilities and API client
server/              # Express backend
  replit_integrations/  # Auth, batch, image modules
shared/              # Shared types and schema
  schema.ts          # Drizzle database schema
  models/            # Type definitions
```

### Key Design Decisions

1. **Shared Schema Pattern**: Database schema in `shared/` directory allows type sharing between frontend and backend, ensuring type safety across the stack.

2. **Modular Server Integrations**: Authentication, batch processing, and image generation are organized into separate modules under `server/replit_integrations/` for maintainability. Chat routes live in `server/routes.ts`, where they run behind sign-in and organization checks.

3. **Privacy-First Design**: Privacy mode toggle affects what data admins/team leads can see—when enabled, only aggregated insights are shown, never raw message content.

4. **Full-stack TypeScript**: Single language across frontend and backend with shared types reduces integration errors.

## External Dependencies

### Database
- **PostgreSQL**: Primary database (provisioned via Replit, connection via `DATABASE_URL`)
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **Replit OIDC**: OpenID Connect authentication via Replit's identity provider
- **Passport.js**: Authentication middleware with OpenID Client strategy

### AI Services
- **OpenAI API**: Chat completions and image generation via Replit AI Integrations
- **Environment Variables**: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Frontend Libraries
- **Radix UI**: Accessible component primitives
- **TanStack Query**: Server state management and caching
- **Recharts**: Data visualization for insights dashboards

### Session & Security
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store
- **SESSION_SECRET**: Required environment variable for session encryption