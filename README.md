# SkyBox

SkyBox is a full-stack foundation for a licensed movie, series, and live-streaming service. It combines the cinematic consumer UI, SkyBox Studio, PostgreSQL domain model, protected APIs, entitlement-based adaptive playback, billing, personalization, and operational analytics in one Next.js modular monolith.

Demo catalogue records are fictional, remain `DRAFT`, and have no playable asset or rights. Production playback fails closed until authentication, PostgreSQL, Redis, Mux, and payment credentials are configured.

## Local setup

```bash
npm install
copy .env.example .env.local
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Authentication and `/admin` require Clerk configuration; Studio also requires an active `AdminUser` with the appropriate database-backed role.

## Validation

```bash
npm run typecheck
npm test
npm run build
npx prisma validate
npm audit
```

See [BACKEND.md](./BACKEND.md) for architecture, provider setup, security invariants, deployment, background maintenance, and backup procedures.
