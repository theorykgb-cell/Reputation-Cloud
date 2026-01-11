# Wikick - Business Reputation Management Platform

## Overview

Wikick is a comprehensive business reputation management platform that enables companies to collect, manage, and analyze customer reviews. The platform features a public-facing frontend for consumers to discover businesses and leave reviews, alongside a subscription-based business dashboard for reputation analytics, review management, and customer engagement tools.

Key capabilities include:
- Public business profiles with aggregated ratings and reviews
- Review submission with optional purchase verification
- Business dashboard with sentiment analytics and NPS tracking
- AI-powered sentiment analysis on reviews
- Review moderation workflow with public/private response options
- Widget and QR code generators for review collection
- Author payment system (150 rubles per review, minimum withdrawal 5000 RUB)
- iOS 26 inspired modern UI with glassmorphism and fluid animations

## User Preferences

Preferred communication style: Simple, everyday language.
Design style: iOS 26 inspired with glassmorphism, modern animations, vibrant teal/cyan primary color, electric violet accent.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Build Tool**: Vite with HMR support
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`
- **Fonts**: Inter (body), Plus Jakarta Sans (headings)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ES Modules
- **API Design**: REST endpoints defined in `shared/routes.ts` with Zod validation
- **Authentication**: Replit Auth via OpenID Connect (Passport.js strategy)
- **Session Storage**: PostgreSQL-backed sessions via `connect-pg-simple`

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with Zod schema integration (`drizzle-zod`)
- **Schema Location**: `shared/schema.ts` (shared between client/server)
- **Migrations**: Drizzle Kit with `db:push` command

### Core Data Models
- **Users**: Managed by Replit Auth (`shared/models/auth.ts`)
- **Businesses**: Company profiles with subscription tiers (free/pro/business)
- **Reviews**: Customer feedback with ratings, sentiment analysis, and moderation status
- **Responses**: Business replies to reviews (public or private)
- **Conversations/Messages**: AI chat integration support

### Authentication Flow
- Replit Auth provides OIDC-based authentication
- User sessions stored in PostgreSQL `sessions` table
- User profiles synced to `users` table on login via upsert
- Protected routes use `isAuthenticated` middleware

### AI Integrations
- **Chat**: OpenAI-compatible API for conversational AI features
- **Image Generation**: GPT-Image-1 model for image generation
- **Batch Processing**: Rate-limited batch operations with retry logic for LLM calls

### Design System
- **Color Palette**: Teal/cyan primary (#0d9488), electric violet accent, pearl gray backgrounds
- **Glass Effects**: Glassmorphism with backdrop-blur and semi-transparent backgrounds
- **Animations**: Float animations, gradient shifts, scroll-triggered reveals
- **Border Radius**: Large (1rem) for modern iOS-like appearance
- **Shadows**: Soft glass shadows for depth

## External Dependencies

### Database
- PostgreSQL (required, connection via `DATABASE_URL` environment variable)

### Authentication
- Replit Auth (OIDC provider)
- Required env vars: `ISSUER_URL`, `REPL_ID`, `SESSION_SECRET`

### AI Services
- OpenAI-compatible API via Replit AI Integrations
- Required env vars: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `@tanstack/react-query`: Server state management
- `openid-client` / `passport`: Authentication
- `zod`: Runtime schema validation
- `recharts`: Dashboard analytics visualization
- `lucide-react`: Icon library
- `date-fns`: Date formatting
- `framer-motion`: Animations and transitions
- `react-helmet-async`: Dynamic meta tags for SEO

### SEO Implementation
- **Meta Tags**: Dynamic page titles and descriptions via `react-helmet-async`
- **Structured Data**: JSON-LD schemas for LocalBusiness, AggregateRating, Review, Breadcrumb, Organization, FAQ
- **Sitemap**: Dynamic `/sitemap.xml` endpoint listing all businesses
- **Robots**: `/robots.txt` with crawl directives and sitemap reference
- **Open Graph/Twitter**: Social sharing meta tags for all key pages
- **SEO Component**: `client/src/components/SEO.tsx` with reusable SEO and JSON-LD components
