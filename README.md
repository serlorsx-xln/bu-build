# BU Build

> Where Bangkok University students building something finally get seen.

A premium, collaboration-first community platform for students who are making things — startups, apps, films, music, businesses, and ideas. **Not** another social network: there are no follower counts, no vanity likes, and no popularity rankings. The product is built around discovery, teammate matching, and meaningful collaboration.

Only verified `@bu.ac.th` students can post, comment, DM, and collaborate. Anyone can browse.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Folder structure](#folder-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Database setup](#database-setup)
- [Realtime](#realtime)
- [Storage](#storage)
- [Authentication flow](#authentication-flow)
- [Design system](#design-system)
- [Deployment](#deployment)
- [Security](#security)
- [Scalability](#scalability)
- [Roadmap](#roadmap)

---

## Tech stack

| Layer        | Choice                                                                 |
| ------------ | --------------------------------------------------------------------- |
| Framework    | Next.js 15 (App Router), React 19, TypeScript                         |
| Styling      | Tailwind CSS v4, shadcn/ui-style components, Framer Motion            |
| Data         | PostgreSQL + Prisma ORM                                               |
| Auth         | Lucia-pattern sessions (`@oslojs/*`) + email OTP, `@bu.ac.th`-only    |
| Email        | Resend (falls back to console logging in dev)                        |
| Realtime     | Postgres `LISTEN/NOTIFY` → SSE (`/api/realtime`) + polling fallback   |
| Storage      | Pluggable: local disk (dev) / Cloudflare R2 (prod)                   |
| Search       | Postgres full-text (`tsvector`) + `pg_trgm` fuzzy                    |
| State        | TanStack Query (server cache) + Zustand (UI) + `next-themes`         |
| Validation   | Zod                                                                   |

> **Note on Lucia:** the `lucia` npm package was deprecated in favour of "own your auth" patterns. We implement the exact same session model directly (random token → SHA-256 session id, sliding expiry, httpOnly cookie) using the maintained `@oslojs/crypto` and `@oslojs/encoding` packages. See [`src/lib/auth/session.ts`](src/lib/auth/session.ts).

---

## Architecture

Single Next.js app, feature-modular and monorepo-ready. Mutations run through typed **Server Actions** (Zod-validated, normalized via [`src/lib/action.ts`](src/lib/action.ts)). Route Handlers power SSE, uploads, and feed pagination. Authorization is enforced centrally in [`src/lib/auth/guards.ts`](src/lib/auth/guards.ts) (there is no RLS since we don't use Supabase).

```
Browser ──RSC + Server Actions──► Next.js ──► Prisma ──► PostgreSQL
   │                                                        │ NOTIFY
   └──────────── SSE /api/realtime ◄── realtime bus ◄───────┘
```

---

## Folder structure

```
prisma/
  schema.prisma        # full schema (users, projects, collab, spaces, DMs, moderation…)
  sql/setup.sql        # FTS vector, pg_trgm indexes, NOTIFY triggers (run after db push)
  seed.ts              # categories, tags, admin, demo students & projects
src/
  app/
    (marketing)/       # public landing
    (auth)/            # login / verify / suspended
    (app)/             # authenticated + public-browse shell
      feed, discover, projects/[slug], new, u/[username], me,
      spaces, messages, notifications, requests, search, settings,
      admin/ (overview, reports, users, moderation)
    api/               # realtime (SSE), upload, feed
    onboarding/        # first-run profile flow
  components/          # shared UI (ui/ primitives, app-shell, command palette…)
  features/            # feature modules: each has actions.ts, queries.ts, schema.ts, components/
    auth, profile, projects, collaboration, discovery, spaces,
    messaging, notifications, search, moderation, marketing
  lib/                 # db, auth, email, storage, realtime, ratelimit, sanitize, utils
  stores/              # Zustand UI stores
```

Each feature module owns its server actions, queries, Zod schemas and components — making it easy to extract into packages later.

---

## Getting started

```bash
# 1. Install
pnpm install

# 2. Configure env
cp .env.example .env   # then edit values

# 3. Start Postgres (any of):
#    - local Postgres, or
#    - docker run --name bu-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bubuild -p 5432:5432 -d postgres:16

# 4. Create schema + indexes + triggers + seed data
pnpm db:setup

# 5. Run
pnpm dev
```

Open http://localhost:3000. To sign in during development, enter any `@bu.ac.th` email — the OTP code is printed to the server console (because `DEV_LOG_OTP=true`). The seeded admin is `admin@bu.ac.th`.

### Useful scripts

| Script                  | Purpose                                              |
| ----------------------- | ---------------------------------------------------- |
| `pnpm dev`              | Dev server                                           |
| `pnpm build` / `start`  | Production build / serve                             |
| `pnpm typecheck`        | `tsc --noEmit`                                       |
| `pnpm lint`             | ESLint                                               |
| `pnpm db:push`          | Push Prisma schema to the database                   |
| `pnpm db:sql`           | Apply `prisma/sql/setup.sql` (FTS + triggers)        |
| `pnpm db:seed`          | Seed demo data                                       |
| `pnpm db:setup`         | push + sql + seed (one shot)                         |
| `pnpm db:studio`        | Prisma Studio                                        |
| `pnpm realtime:worker`  | Standalone LISTEN worker (for persistent hosts)      |

---

## Environment variables

See [`.env.example`](.env.example). Key ones:

- `DATABASE_URL` / `DIRECT_DATABASE_URL` — pooled and direct Postgres URLs. The direct URL is used by the realtime LISTEN connection and `db:sql`.
- `ALLOWED_EMAIL_DOMAIN` — defaults to `bu.ac.th`. Rename here to re-target another university.
- `AUTH_SECRET` — used to hash OTP codes (`openssl rand -hex 32`).
- `RESEND_API_KEY` + `EMAIL_FROM` — production email. Leave blank in dev (`DEV_LOG_OTP=true`).
- `STORAGE_DRIVER` — `disk` or `r2`, plus the `R2_*` values for production.
- `SEED_ADMIN_EMAIL`: the email that gets the ADMIN role. Optional; when unset no one is promoted.

---

## Database setup

The Prisma schema is the source of truth. A small amount of Postgres-specific SQL lives in [`prisma/sql/setup.sql`](prisma/sql/setup.sql) and **must be applied after `prisma db push`**:

- `pg_trgm` extension + trigram GIN indexes on project titles, profile name/username, tags
- a generated `searchVector tsvector` column on `Project` + a GIN index
- `LISTEN/NOTIFY` trigger functions for `Notification` and `Message` inserts (these power realtime)

`pnpm db:setup` runs push → SQL → seed in order. The SQL is idempotent.

---

## Realtime

Inserts into `Notification` / `Message` fire a Postgres `pg_notify('bu_events', …)`. The in-process bus ([`src/lib/realtime/bus.ts`](src/lib/realtime/bus.ts)) keeps one `LISTEN` connection per Node process and fans events out to SSE subscribers at [`/api/realtime`](src/app/api/realtime/route.ts), scoped to the signed-in user. The client ([`src/components/realtime-listener.tsx`](src/components/realtime-listener.tsx)) shows toasts and refreshes data.

**Deployment caveat:** long-lived `LISTEN` connections are unreliable on serverless (Vercel). The client therefore also refreshes on realtime events and the app degrades gracefully. For rock-solid realtime in production, run the app (or the [`realtime:worker`](src/lib/realtime/worker.ts)) on a persistent host (Railway/Render/Fly).

---

## Storage

[`src/lib/storage/index.ts`](src/lib/storage/index.ts) defines a `StorageAdapter` interface with two implementations:

- **DiskAdapter** (`STORAGE_DRIVER=disk`) — writes to `public/uploads`, ideal for local dev.
- **R2Adapter** (`STORAGE_DRIVER=r2`) — Cloudflare R2 via the S3 API.

Uploads go through [`/api/upload`](src/app/api/upload/route.ts), which enforces auth, rate limits, file type and a 25 MB size cap.

---

## Authentication flow

1. `/login` → enter `@bu.ac.th` email. Server validates the domain, rate-limits per IP + email, generates a 6-digit OTP (stored hashed), and emails it via Resend.
2. Enter the code → verified against the hash with expiry + attempt limits. A `STUDENT` user is created/verified, a Lucia-pattern session cookie is set.
3. New users complete a 3-step onboarding (`/onboarding`) to create their profile.
4. Guests can browse public pages; all write actions call `requireVerifiedStudent()`. Admin routes use `pageRequireRole("MODERATOR")`. Suspended/banned users are bounced to `/suspended` and their sessions are revoked.

Roles: `ADMIN` > `MODERATOR` > `STUDENT` > `GUEST`.

---

## Design system

CSS-variable tokens in [`src/app/globals.css`](src/app/globals.css) (OKLCH color system, light/dark, spacing/radius/shadow scales, glass + gradient utilities, shimmer skeletons). Motion variants in [`src/lib/motion.ts`](src/lib/motion.ts). shadcn-style primitives in `src/components/ui`. Dark/light via `next-themes`. Includes a `⌘K` command palette, keyboard shortcuts (`N` to post, `/` to search), optimistic UI, loading skeletons, empty states, and toasts.

---

## Deployment

**Production on BU VPS:** see **[docs/DEPLOY-BU.md](docs/DEPLOY-BU.md)** (Thai runbook — Resend subdomain, R2, nginx, PM2).

**Recommended (fully managed, free tiers):**

1. **Database:** [Neon](https://neon.tech) or [Railway](https://railway.app) Postgres. Set `DATABASE_URL` (pooled) and `DIRECT_DATABASE_URL` (direct).
2. **App:** [Vercel](https://vercel.com). Import the repo, add env vars. Build command is `pnpm build` (runs `prisma generate`).
3. **First deploy DB init:** run `pnpm db:push && pnpm db:sql && pnpm db:seed` against the production database (locally with prod env, or a one-off job).
4. **Email:** add a verified domain in Resend, set `RESEND_API_KEY` + `EMAIL_FROM`, set `DEV_LOG_OTP=false`.
5. **Storage:** create an R2 bucket, set `STORAGE_DRIVER=r2` and the `R2_*` vars, expose a public bucket URL.
6. **Realtime:** works on Vercel with graceful fallback. For durable streams, also deploy on Railway/Render and/or run `pnpm realtime:worker`.

---

## Security

- BU-domain-restricted signup + email OTP (hashed, expiring, attempt-limited).
- Central authorization guards; middleware gates protected routes by session presence.
- Zod validation on every action input; `sanitize-html` on all user content.
- Postgres-backed rate limiting on OTP, posting, comments, DMs, uploads, reports.
- Reporting + moderation queue + user suspension/ban + role management.
- Full audit log (`AuditLog`) and moderation log (`ModerationLog`).
- httpOnly, `SameSite=Lax`, `Secure` (in prod) session cookies; sessions revoked on ban/suspend.

---

## Scalability

- Cursor-based pagination on the feed; indexed queries throughout (see `@@index` in the schema).
- GIN indexes for full-text + trigram search.
- RSC + streaming + route-level caching; client islands code-split (editor, palette).
- Feature-modular structure ready to split into a Turborepo (`packages/db`, `packages/ui`).
- Storage and realtime are adapter-based, so swapping providers (R2 → S3, SSE → Pusher/Ably) is localized.
- Next steps for very high scale: move rate limiting to Redis/Upstash, add a read replica, push search to Meilisearch, and run a dedicated realtime service.

---

## Roadmap

- **v1 (this build):** auth, feed, posting, collaboration, profiles, spaces, DMs, realtime notifications, search, admin/moderation, safety.
- **v1.1:** smarter recommendations & teammate matching, presence/typing indicators, richer analytics, email digests.
- **v1.2:** PWA/offline, Thai/English i18n, project milestones & updates, events/hackathon mode.
- **v2:** opportunities board (internships, gigs), org/club accounts, reputation via contributions (never vanity metrics).

---

Built like a real venture-backed product — collaboration over clout.
