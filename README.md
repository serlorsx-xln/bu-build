# BU Build

> Where Bangkok University students building something finally get seen.

A premium, collaboration-first community platform for students who are making things — startups, apps, films, music, businesses, and ideas. **Not** another social network: there are no follower counts, no vanity likes, and no popularity rankings. The product is built around discovery, teammate matching, and meaningful collaboration.

Only students with a verified Bangkok University email (`@bu.ac.th` or `@bumail.net`) can post, comment, DM, and collaborate. Anyone can browse.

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
| Auth         | Lucia-pattern sessions (`@oslojs/*`) + email OTP, BU email domains only |
| Email        | Resend (falls back to console logging in dev)                        |
| Realtime     | Postgres `LISTEN/NOTIFY` → SSE (`/api/realtime`) + polling fallback   |
| Storage      | Pluggable: local disk (dev) / Cloudflare R2 (prod)                   |
| Search       | Postgres full-text (`tsvector`) + `pg_trgm` fuzzy                    |
| State        | TanStack Query (server cache) + Zustand (UI) + `next-themes`         |
| Validation   | Zod                                                                   |
| Languages    | English, Thai, Chinese, Japanese (`next-intl`, `messages/*.json`)     |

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
  migrations/          # applied with prisma migrate deploy
  sql/setup.sql        # FTS vector, pg_trgm indexes, NOTIFY triggers (run after migrations)
  seed.ts              # categories, tags, optional admin, optional demo data
messages/              # UI copy: en, th, zh, ja (keys must match, see pnpm i18n:check)
src/
  app/
    (auth)/            # sign in (/), /login, /suspended
    (app)/             # authenticated + public-browse shell
      feed, discover, people, projects/[slug], new, my-projects,
      u/[username], me, spaces, messages, notifications, requests,
      search, settings,
      admin/ (overview, reports, users, projects, comments, requests,
              spaces, taxonomy, moderation, audit)
    api/               # realtime (SSE), upload, feed, badges, health
    onboarding/        # first-run profile flow
  components/          # shared UI (ui/ primitives, app-shell, command palette…)
  features/            # feature modules: actions, queries, schemas and components
    admin, auth, collaboration, discovery, messaging, moderation,
    notifications, people, profile, projects, search, spaces
  i18n/                # next-intl setup and translated server messages
  lib/                 # db, auth, email, storage, realtime, ratelimit, sanitize, utils
  stores/              # Zustand UI stores
e2e/                   # Playwright specs
deploy/                # Dockerfile, entrypoint and the VPS kit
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

Open http://localhost:3000. To sign in during development, enter any `@bu.ac.th` or `@bumail.net` email. The OTP code is printed to the server console because `DEV_LOG_OTP=true`. The address in `SEED_ADMIN_EMAIL` becomes the admin when the seed runs.

### Useful scripts

| Script                  | Purpose                                                |
| ----------------------- | ------------------------------------------------------ |
| `pnpm dev`              | Dev server                                             |
| `pnpm build` / `start`  | Production build / serve                               |
| `pnpm check`            | Typecheck, lint, unit tests, i18n parity and dead code |
| `pnpm typecheck`        | `tsc --noEmit`                                         |
| `pnpm lint`             | ESLint, zero warnings allowed                          |
| `pnpm test`             | Unit tests (Vitest)                                    |
| `pnpm test:e2e`         | End-to-end tests (Playwright, needs Postgres)          |
| `pnpm i18n:check`       | All locales have the same keys as English              |
| `pnpm knip`             | Unused files, exports and dependencies                 |
| `pnpm db:setup`         | migrate deploy + sql + seed (one shot)                 |
| `pnpm db:migrate`       | Create and apply a migration in development            |
| `pnpm db:sql`           | Apply `prisma/sql/setup.sql` (FTS + triggers)          |
| `pnpm db:seed`          | Seed demo data                                         |
| `pnpm db:seed:prod`     | Seed without demo data                                 |
| `pnpm db:studio`        | Prisma Studio                                          |
| `pnpm digest:send`      | Email the daily digest to people who opted in          |
| `pnpm realtime:worker`  | Standalone LISTEN worker (for persistent hosts)        |

---

## Environment variables

See [`.env.example`](.env.example). Key ones:

- `DATABASE_URL` / `DIRECT_DATABASE_URL` — pooled and direct Postgres URLs. The direct URL is used by the realtime LISTEN connection and `db:sql`.
- `NEXT_PUBLIC_APP_URL`: the app's URL. `PUBLIC_SITE_URL` is an optional server-only override for metadata, sitemap and email links.
- `ALLOWED_EMAIL_DOMAIN`: comma-separated, defaults to `bu.ac.th,bumail.net`.
- `AUTH_SECRET` — used to hash OTP codes (`openssl rand -hex 32`).
- `RESEND_API_KEY` + `EMAIL_FROM` — production email. Leave blank in dev (`DEV_LOG_OTP=true`).
- `STORAGE_DRIVER` — `disk` or `r2`, plus the `R2_*` values for production.
- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`: optional Redis rate limiting. Without them Postgres is used.
- `SEED_ADMIN_EMAIL`: the email that gets the ADMIN role. Optional; when unset no one is promoted.
- `SEED_DEMO`: `true` seeds demo people, projects, requests, chats, reports and notifications, `false` seeds only categories and tags. With `SEED_ADMIN_EMAIL` set, that account gets its own posts, inbox and spaces, so every screen has content when you sign in with it.

---

## Database setup

The Prisma schema is the source of truth. A small amount of Postgres-specific SQL lives in [`prisma/sql/setup.sql`](prisma/sql/setup.sql) and **must be applied after the migrations**:

- `pg_trgm` extension + trigram GIN indexes on project titles, profile name/username, tags
- a generated `searchVector tsvector` column on `Project` + a GIN index
- `LISTEN/NOTIFY` trigger functions for `Notification` and `Message` inserts (these power realtime)

`pnpm db:setup` runs migrations → SQL → seed in order. The SQL is idempotent.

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

1. `/login` → enter a BU email. Server validates the domain, rate-limits per IP + email, generates a 6-digit OTP (stored hashed), and emails it via Resend.
2. Enter the code → verified against the hash with expiry + attempt limits. A `STUDENT` user is created/verified, a Lucia-pattern session cookie is set.
3. New users complete a 3-step onboarding (`/onboarding`) to create their profile.
4. Guests can browse public pages; all write actions call `requireVerifiedStudent()`. Admin routes use `pageRequireRole("MODERATOR")`. Suspended/banned users are bounced to `/suspended` and their sessions are revoked.

Roles: `ADMIN` > `MODERATOR` > `STUDENT` > `GUEST`.

---

## Design system

CSS-variable tokens in [`src/app/globals.css`](src/app/globals.css) (OKLCH color system, light/dark, spacing/radius/shadow scales, skeletons). Motion variants in [`src/lib/motion.ts`](src/lib/motion.ts). shadcn-style primitives in `src/components/ui`. Dark/light via `next-themes`. Includes a `⌘K` command palette, keyboard shortcuts (`N` to post, `/` to search), optimistic UI, loading skeletons, empty states, and toasts.

---

## Deployment

**Current production: Coolify.** [`docker-compose.coolify.yml`](docker-compose.coolify.yml) runs the app (built from [`deploy/Dockerfile`](deploy/Dockerfile)) and Postgres 16.

- Set secrets in the Coolify UI, never in the repo: `POSTGRES_PASSWORD`, `AUTH_SECRET`, `DATABASE_URL`, `DIRECT_DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, plus `RESEND_API_KEY` and `R2_*` when used.
- The public URL is pinned with `PUBLIC_SITE_URL` in the compose file. Change it there, together with the Traefik `Host` rules, when the domain moves.
- Migrations and `setup.sql` run on every container start. Demo data is added only while `SEED_DEMO=true`.
- Pushing to `main` does not deploy by itself. Trigger the deploy in Coolify.

**Alternative: a plain VPS.** See [docs/DEPLOY-BU.md](docs/DEPLOY-BU.md) (Thai runbook with nginx, PM2, Resend and R2).

**Alternative: managed hosting (Vercel + Neon or Railway Postgres).** Add the env vars, build with `pnpm build`, and run `pnpm db:setup:prod` once against the production database. Use `STORAGE_DRIVER=r2`, since the disk is not persistent there.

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
- Server components with streamed loading states; client code only where the page is interactive.
- Feature-modular structure ready to split into a Turborepo (`packages/db`, `packages/ui`).
- Storage and realtime are adapter-based, so swapping providers (R2 → S3, SSE → Pusher/Ably) is localized.
- Next steps for very high scale: turn on Upstash rate limiting, add a read replica, push search to Meilisearch, and run a dedicated realtime service.

---

## Roadmap

- **Shipped:** auth, feed, posting, collaboration requests, profiles, people directory, spaces, DMs, realtime notifications, search, admin and moderation, four languages, installable PWA with an offline page, opt-in email digest.
- **Next:** project milestones and updates, events and hackathon mode, typing indicators, richer analytics.
- **Later:** opportunities board (internships, gigs), club accounts, reputation through contributions (never vanity metrics).

---

Built like a real venture-backed product — collaboration over clout.
