# AGENTS.md

## Stack
- Next.js 16.2.3 App Router app at repo root.
- React 19, TypeScript strict mode, Tailwind CSS v4, Bun package manager/runtime.
- Prisma 7 + PostgreSQL, Better Auth, tRPC 11, t3-env, Biome, Vitest.

## Structure
- Route entrypoints live in `src/app/` and should stay thin. Current public route group: `(public)`, plus concrete `auth/`, `dashboard/`, `api/auth/[...all]`, and `api/trpc/[trpc]` routes.
- Boilerplate-only domain code currently lives in `src/modules/auth/server/*`. Add other module files only when feature work starts.
- Shared infra lives in `src/shared/*`. `src/shared/components/ui/*` is reserved for shadcn/ui components only. Shared types live in `src/shared/types/*`.
- App-wide tRPC init/composition lives in `src/trpc/*`.
- Import alias `@/*` maps to `src/*` via `tsconfig.json`.

## Commands
- Install deps: `bun install`
- Dev server: `bun dev`
- Production build: `bun run build`
- Standalone typecheck: `bunx tsc --noEmit`
- Lint: `bun run lint`
- Format: `bun run format`
- Tests: `bun run test`
- Start local Postgres: `docker compose up -d`
- Push schema: `bun run db:push`
- Open Prisma Studio: `bun run db:studio`
- Initialize worktree resources: `bun run worktree:init`
- Destroy worktree resources: `bun run worktree:destroy`

## Verification
- Best working repo-wide check today: `bun run lint && bun run test && bunx tsc --noEmit && bun run build`
- `next build` already runs TypeScript as part of the build.
- Prisma client generation is required after dependency changes and runs via `postinstall`; manual fallback is `bun run db:generate`.

## Known Gotchas
- Prisma 7 reads connection config from `prisma.config.ts`, not `schema.prisma`. Keep datasource URLs in config/env, not in the Prisma schema file.
- Worktrees share one local Postgres container. Each worktree should use its own `.env.worktree.local`, main DB, and shadow DB via `worktree.sh`.
- `src/shared/db/client.ts` uses Prisma's `@prisma/adapter-pg`; do not remove the adapter or PrismaClient construction will fail at runtime.
- Local DB workflow assumes Docker Compose. If DB commands fail, verify Docker Desktop / daemon is running before changing Prisma code.
- Better Auth server wiring lives in `src/modules/auth/server/auth.ts`; route handler is `src/app/api/auth/[...all]/route.ts`.
- Keep route files blank/thin until feature work starts. Push Prisma/domain logic into modules or shared infrastructure.
- Use `date-fns` for date utilities instead of ad-hoc `Date` helpers.

## Style Source Of Truth
- Formatting/linting preferences come from `biome.json`: 2 spaces, single quotes in JS/TS, double quotes in JSX, semicolons omitted, trailing commas enabled.

@RTK.md
