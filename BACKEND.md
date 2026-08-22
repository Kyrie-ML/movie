# SkyBox backend operations

## Architecture

SkyBox is a Next.js 16 modular monolith. Route Handlers authenticate, authorize, validate with Zod, call domain services, and return the common `{ success, data | error }` envelope. Business logic lives under `services/`; external systems are isolated under `providers/`.

The primary domains are catalog, profiles, library, search, recommendations, home programming, live TV, video ingestion, playback entitlement, devices, billing, notifications, analytics, and Studio administration. PostgreSQL is authoritative for durable state. Redis is used for rate limits and active playback TTLs; production requests fail closed when a security-critical Redis operation cannot run.

## Required production services

- PostgreSQL with automated backups and point-in-time recovery.
- Clerk with sign-in methods and verified webhook delivery to `/api/webhooks/clerk`.
- Upstash Redis for rate limits and playback-session liveness.
- Mux for direct/resumable upload, adaptive HLS, signed playback, and verified webhooks at `/api/webhooks/video`.
- Stripe for subscriptions and verified webhooks at `/api/webhooks/payments`.
- A background scheduler calling `/api/cron/maintenance` with `Authorization: Bearer $CRON_SECRET`.

M-Pesa STK Push and query/reconciliation primitives are prepared in `providers/payments/mpesa/provider.ts`. M-Pesa callbacks must be persisted and reconciled with a provider query before activating a subscription. Browser success state is never authoritative.

Configure every value in `.env.example` separately for development, staging, and production. Never reuse production payment, auth, media, or webhook secrets outside production.

## Database lifecycle

Use committed migrations; never run `db push` against production.

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

The seed is idempotent. It creates reference genres, countries, languages, data-driven plans, roles, permissions, feature flags, and disabled/draft records clearly marked `[DEMO]`. It does not seed a playable or licensed title. Provision the first `AdminUser` out of band after its Clerk identity and the `SUPER_ADMIN` role exist.

## Media workflow

1. An authorized Studio operator creates metadata.
2. `/api/admin/uploads` creates a Mux direct upload URL; the movie master never passes through the Next.js server.
3. Mux webhook signatures and event IDs are verified before state changes.
4. Provider processing makes the `VideoAsset` ready.
5. QC, artwork, rights, territories, and maturity metadata must be complete.
6. An authorized publisher publishes immediately or schedules publication.
7. `/api/playback/authorize` re-checks user, profile, parental limits, publication, rights window, country, plan, device, and concurrency before creating a short-lived signed HLS grant.

Source masters and permanent premium playback URLs are never returned to viewers. DRM concerns remain behind the video-provider boundary.

## Background work

`POST /api/cron/maintenance` performs scheduled publication, rights expiration, and playback-session expiry. `BackgroundJob` and `WebhookEvent` provide durable attempts, retry metadata, and failure visibility. Connect a durable queue such as Vercel Workflow, Inngest, or Trigger.dev before enabling asynchronous email, push, aggregation, and reconciliation workloads at scale.

Recommended schedules:

- maintenance and rights expiry: every 5 minutes;
- webhook retry worker: every minute;
- notifications: continuously through the selected queue;
- trending and Top 10 aggregation: hourly;
- recommendation refresh: after material profile signals and nightly backfill.

## Security invariants

- Clerk owns password, session, email verification, OAuth, magic-link, and recovery security.
- The development header identity works only when explicitly enabled and is ignored in production.
- Studio pages and APIs require active database-backed roles and granular permissions.
- Profile ownership, PIN hash/lockout, maturity, blocked titles, rights, territory, subscription, devices, and stream limits are enforced server-side.
- Webhooks use raw request bodies, signature verification, payload hashes, and idempotency records.
- Payment and video provider secrets stay server-only.
- Global CSP, HSTS, content-type, referrer, framing, and permissions headers are configured in `next.config.ts`.
- Mutation inputs are schema-validated and unhandled errors return no stack trace.
- Account deletion pseudonymizes personal fields while retaining billing records required for accounting and fraud controls; data export omits provider credentials.

Review the CSP provider origins before launch. Add the exact Mux image/video and storage CDN origins used by the production account instead of broad wildcards.

## Backup and restore

Enable provider-managed daily backups and point-in-time recovery. Test restoration quarterly in a separate project:

1. Freeze writes or select a recovery timestamp.
2. Restore PostgreSQL into a new isolated instance.
3. Run `prisma migrate status` against the restored database.
4. Compare row counts for users, subscriptions, payments, content, rights, and webhook events.
5. Verify a non-production browse and entitlement flow using staging provider keys.
6. Rotate connection strings and only then promote the restored instance.

Object/video recovery is provider-specific. Enable provider retention/versioning and record asset IDs in PostgreSQL. A database restore cannot recreate deleted source media.

## Release checklist

- Run typecheck, unit tests, production build, Prisma validation, and dependency audit.
- Apply migrations before promoting application traffic.
- Verify Clerk, Mux, and Stripe webhook signatures in staging with real test events.
- Verify rate-limit failure behavior and the maintenance scheduler.
- Create least-privilege Studio operators; do not share a super-admin identity.
- Exercise upload → processing → QC → rights → publish → signed playback end-to-end using content cleared for testing.
- Confirm backups, alerts, log retention, privacy policy, rights documentation, and incident contacts.
