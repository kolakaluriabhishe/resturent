# Savor - Restaurant Food Ordering SaaS

## Overview

Savor is a single-restaurant SaaS web application for online food ordering. It provides an independent, customizable digital ordering system with a smooth customer experience, replacing reliance on manual orders or third-party platforms. The application features role-based access for customers and restaurant admins, real-time order management, menu browsing, cart functionality, and order tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: 
  - TanStack React Query for server state and API caching
  - Zustand for client-side state (cart persistence)
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful endpoints with typed contracts defined in `shared/routes.ts`
- **Authentication**: Replit Auth integration using OpenID Connect with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL via connect-pg-simple

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for database migrations (`drizzle-kit push`)

### Project Structure
```
├── client/           # React frontend application
│   └── src/
│       ├── components/   # UI components (shadcn/ui)
│       ├── hooks/        # Custom React hooks
│       ├── pages/        # Route components
│       └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database access layer
│   └── replit_integrations/  # Auth integration
├── shared/           # Shared types and schemas
│   ├── schema.ts     # Drizzle database schema
│   ├── routes.ts     # API contract definitions
│   └── models/       # Auth-related models
└── migrations/       # Database migration files
```

### Key Design Patterns
- **Typed API Contracts**: The `shared/routes.ts` file defines input/output schemas using Zod, ensuring type safety across frontend and backend
- **Storage Interface Pattern**: `server/storage.ts` abstracts database operations behind an interface for testability
- **Path Aliases**: TypeScript path aliases (`@/`, `@shared/`) for clean imports
- **Monorepo-lite**: Single repository with shared code between client and server

### Database Schema
Core tables include:
- `users` - User accounts (Replit Auth)
- `sessions` - Session storage for auth
- `categories` - Menu categories
- `menu_items` - Food items with prices, descriptions, images
- `orders` - Customer orders with status tracking
- `order_items` - Individual items within orders
- `reviews` - Customer ratings and feedback

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- Uses Drizzle ORM for type-safe queries and schema management

### Authentication
- **Replit Auth**: OpenID Connect-based authentication
- Required environment variables: `REPL_ID`, `ISSUER_URL`, `SESSION_SECRET`
- Sessions stored in PostgreSQL `sessions` table

### Third-Party Libraries
- **shadcn/ui**: Pre-built accessible UI components (Radix UI primitives)
- **TanStack Query**: Server state management and caching
- **Zustand**: Lightweight client state management
- **Framer Motion**: Animation library
- **Recharts**: Data visualization for admin analytics

### Build & Development
- **Vite**: Frontend build tool with React plugin
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development