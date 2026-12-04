# KL-FINANCE

Site d’information financière en italien, avec comptes clients, demandes de crédit et espace équipe.

## Run & Operate

- Install dependencies with `pnpm install --frozen-lockfile` (Node.js 24, pnpm 10).
- Start the managed workflow `artifacts/franfinance-site: web` for the site at `/`.
- Start `artifacts/api-server: API Server` for the API at `/api`.
- Optional: `artifacts/mockup-sandbox: Component Preview Server` serves the design canvas at `/__mockup`.
- Managed workflows supply `PORT` and `BASE_PATH`; do not run the frontend from the workspace root.
- `GET /api/healthz` checks server availability.
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Database env: development uses `DATABASE_URL`; production uses the Neon secret `NEON_PRODUCTION_DATABASE_URL`.
- `pnpm --filter @workspace/db run push` is for development only; do not point it at production.
- The imported database schema has been initialized in the development database. The ZIP does not restore previous accounts or dossiers.
- Local email/password accounts use PostgreSQL. Clerk remains available for the legacy-account bridge; the new development Clerk instance does not restore the old instance's users.
- Clerk keys are provisioned through Replit Auth configuration; never commit their values.
- App Storage has been provisioned for new attachments (`PRIVATE_OBJECT_DIR` and `PUBLIC_OBJECT_SEARCH_PATHS` are managed by Replit); importing the code does not restore previously stored files.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
