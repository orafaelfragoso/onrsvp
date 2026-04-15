# OnRSVP

Organizer-first RSVP app built with Next.js App Router, React 19, TypeScript, Bun, Prisma, PostgreSQL, Better Auth, and tRPC.

## Deliverables

- Deployed app: `https://onrsvp.vercel.app/`
- Demo organizer credentials:
  - Email: `admin@test.com`
  - Password: `12345678`
- Loom: not included

## Setup

### Prerequisites

- Bun
- Docker Desktop or another local Docker runtime

### Local run

```bash
bun install
cp .env.example .env
docker compose up -d
bun run db:push
bun run db:seed
bun dev
```

App runs at `http://localhost:3000` by default.

### Useful commands

```bash
bun run test
bun run lint
bun run typecheck
bun run build
```

## What I Built

- Public event discovery page with upcoming event cards, capacity visibility, and shareable RSVP pages.
- Authenticated organizer dashboard for creating and editing events, tracking RSVP counts, and reviewing recent activity.
- Guest RSVP flow with server-side validation, duplicate protection, capacity enforcement, and generated check-in codes.
- Organizer event detail flow with RSVP review, cancellation, and check-in actions.

Taken together, the product covers the core loop I would expect from a small event operations tool: publish an event, collect RSVPs, monitor capacity, and run check-in from the organizer workspace.

## Stretch Goals I Picked

- Public event browsing in addition to direct RSVP links.
Reason: it makes the product easier to evaluate quickly and demonstrates a clean public vs protected route split.

- Organizer activity log and dashboard metrics.
Reason: it turns the dashboard into an operations surface instead of stopping at CRUD.

- Check-in codes.
Reason: it closes the loop from RSVP collection to event-day operations.

## What I Cut And Why

- Invitation delivery, email notifications, and reminder workflows.
Reason: the evaluation criteria place more weight on schema design, auth boundaries, and end-to-end RSVP operations than outbound messaging.

- Multi-organizer teams and fine-grained roles.
Reason: single-organizer ownership keeps authorization and data access rules explicit, which mattered more than adding role complexity in this scope.

- Guest self-service RSVP edits.
Reason: organizer-side cancellation and check-in covered the more important operational paths for the time available.

## Trade-Offs

- I chose tRPC as the primary boundary instead of splitting writes across Server Actions and reads across ad hoc REST handlers.
Why: for a take-home with a small team surface area, the bigger risk was inconsistency in validation, auth checks, and response typing. Centralizing those concerns in typed procedures kept the contract explicit and let the UI stay thin.
Trade-off: this is more infrastructure than the absolute minimum App Router implementation. If the product grew, I would re-evaluate whether the simplest form submissions should move to Server Actions while keeping tRPC for richer client-driven interactions.

- I kept route files thin and pushed business logic into module-level server services rather than doing data access directly inside page components.
Why: App Router works best when pages are composition points, not where ownership rules, transaction logic, and query shaping accumulate. This also made Prisma and auth-heavy behavior easier to test without rendering full pages.
Trade-off: there is some indirection when reading the code for the first time. I accepted that because the project already has enough domain behavior around event ownership, capacity, duplicate RSVP handling, and check-in state that keeping everything inline would become harder to reason about.

- I optimized the public RSVP experience for correctness and freshness instead of static performance.
Why: remaining capacity, duplicate RSVP checks, and check-in state are all operationally sensitive. Serving stale pages here would create more product risk than the modest cost of dynamic rendering.
Trade-off: this leaves some cache efficiency on the table. In production, I would keep mutation paths strongly consistent while introducing more deliberate caching for lower-risk public content, such as event discovery lists or mostly static event metadata.

## AI Usage

- OpenCode / GPT-5.4 for implementation assistance, review passes, and README drafting.
- I added local skills/config to keep outputs consistent across the project, especially for React/Next.js best practices, code review, UI work, and token-efficient workflows.
- I wrote a custom `worktree.sh` script to make git worktree setup and cleanup fast, then used Codex in parallel worktrees to speed up independent tasks without turning the main branch into a mess.
- I used RTK to further reduce input/output token overhead during iteration.

## Time Spent

- Roughly 8 hours across a few days.
- Core product scope took about 3 hours. The remaining time went into refinement: schema edges, validation, UI polish, test coverage, and README quality.

## If This Went To Production At 10x Scale

- I would keep PostgreSQL and Prisma initially, but I would stop treating the app as a single database, single request path system.
At true scale, the biggest shift is architectural: separate latency-sensitive transactional paths from fan-out, analytics, and back-office workloads. RSVP creation, cancellation, auth, and check-in stay strongly consistent on the write path. Email, reminders, exports, activity aggregation, dashboards, and search move to asynchronous pipelines.

- I would introduce a clearer service boundary around the core domains.
The current modular monolith is the right starting point, but for 100M users I would likely evolve toward at least three independently scalable surfaces: identity/auth, event management, and guest RSVP/check-in. That does not mean jumping straight to microservices everywhere. It means giving each domain its own scaling profile, failure boundaries, queues, and data access patterns while preserving a simple developer model for as long as possible.

- I would redesign the data layer around workload shape, not just entities.
For the transactional store, PostgreSQL can still work well if the data is partitioned deliberately, especially by organizer or event, with careful indexing and hot-path query design. For very large guest lists and event histories, I would introduce read models optimized for organizer dashboards instead of repeatedly computing counts and activity from primary tables. That likely means a combination of materialized aggregates, denormalized reporting tables, and cache layers such as Redis for hot operational reads.

- I would move all high-fan-out work to event-driven background processing.
Every RSVP mutation would publish domain events such as `rsvp.created`, `rsvp.cancelled`, and `rsvp.checked_in`. Workers would consume those events to drive email delivery, reminders, analytics, audit streams, exports, and aggregate refreshes. This keeps the core request path fast and gives much better resilience when downstream systems degrade.

- I would make the public read path globally distributed, but keep writes region-aware.
Public event pages and static assets should sit behind a CDN and edge cache. Public discovery pages can tolerate more caching than RSVP submission itself. Actual RSVP writes and organizer mutations should be routed to the primary region for the owning tenant or shard to avoid consistency problems. If the product reached global scale, I would strongly consider regional data placement by tenant rather than trying to make every mutation active-active across the world.

- I would harden the system for abuse, spikes, and event-day burst traffic.
Large public RSVP products attract scraping, credential attacks, and bot submissions. I would add layered rate limiting, bot detection, WAF rules, idempotency keys, and more explicit operational controls around public forms and auth endpoints. Event-day check-in also needs burst tolerance, so I would design for high write concurrency, optimistic locking where appropriate, and possibly short-lived local caches for check-in stations if offline or semi-connected operation became a requirement.

- I would invest early in observability and operational tooling.
At 100M users, correctness bugs and performance regressions become revenue and trust issues. I would want distributed tracing, structured logs, SLOs for critical flows, per-tenant visibility, queue health dashboards, replay tooling for domain events, and auditability for organizer actions. I would also add load testing and capacity modeling as part of the release process, not as a one-off exercise.

- I would revisit some technology choices only when the workload justifies it.
Next.js, React, TypeScript, and Prisma are all reasonable early choices. I would keep them while they are helping delivery speed. The first technologies I would expect to add, not replace, are Redis for caching and coordination, a queue/event bus for asynchronous workflows, object storage for exports/assets, and a warehouse or OLAP system for product analytics. I would only split the runtime further once real bottlenecks and team boundaries made that complexity worth paying for.

## Engineering Quality Improvements With More Time

- Add pre-commit and pre-push enforcement.
At minimum: formatting, linting, typecheck, and a targeted test selection on every commit path. In a larger team, this prevents avoidable drift and keeps the main branch from accumulating low-signal failures.

- Add stronger CI gates and make them branch-protection requirements.
I would want a consistent pipeline for lint, typecheck, unit tests, integration tests, build, Prisma migration validation, and preview deployment health checks. For a project that ships frequently, release quality comes as much from guardrails as from individual developer discipline.

- Add code coverage reporting, but use it as a decision tool instead of a vanity metric.
I care less about a blanket percentage and more about protecting critical paths: auth boundaries, event ownership rules, RSVP capacity enforcement, duplicate handling, and check-in flows. I would add diff coverage thresholds and explicit coverage expectations for high-risk modules.

- Add end-to-end coverage for the most important user journeys.
The current test suite is strong at unit and service level, but for a product at scale I would also want browser-driven coverage for sign-up, sign-in, event creation, public RSVP, organizer cancellation, and check-in. Those flows are where regressions become customer-visible fastest.

- Tighten the database delivery workflow.
For a larger system, I would treat schema changes with more ceremony: migration linting, backward-compatible rollout rules, production-safe expand/migrate/contract patterns, and automated checks to catch destructive changes before they ship.

- Standardize environment setup and ephemeral review environments.
I would invest in one-command local bootstrap, seeded demo data, reproducible test data, and preview environments per branch. At team scale, friction in setup and review burns a surprising amount of time and causes inconsistent debugging outcomes.

- Add release tooling and safer deployment patterns.
That includes feature flags, canary or percentage rollouts, fast rollback paths, migration sequencing, and release checklists for high-risk changes. At 100M users, the goal is not only shipping quickly, but making bad releases small, visible, and reversible.

- Improve observability for developers, not only operators.
I would add structured error taxonomy, request correlation IDs, query visibility, tracing in local and preview environments, and dashboards tied to product flows rather than only infrastructure graphs. The faster engineers can answer "what broke, where, and for whom," the more stable the delivery cadence becomes.

- Add better ownership and consistency conventions in the repo itself.
Examples: CODEOWNERS, ADRs for major architectural decisions, clearer module boundaries, generation/boilerplate rules, and a shared definition of what "done" means for new features. Large projects fail as often from inconsistent engineering habits as from bad technical choices.

- Invest in test data builders and contract testing.
As the domain grows, fixtures become hard to trust if every test hand-builds data slightly differently. I would add better factories/builders for organizer, event, RSVP, and activity data, plus contract tests around the APIs and read models that other parts of the system depend on.

- Add dependency and security automation.
That means automated dependency update workflows, secret scanning, vulnerability alerts, lockfile discipline, and periodic audits of auth/session configuration. At scale, security and maintenance hygiene need to be part of the default engineering system, not periodic cleanup.

## Notes For Reviewers

- Public routes live under `src/app/(public)`.
- Protected organizer routes live under `src/app/dashboard` and are guarded server-side in `src/modules/auth/server/guards.ts`.
- Input validation lives at the boundary with Zod schemas in module `lib/schemas.ts` files and is enforced again through tRPC procedures.
- Route files stay intentionally thin; business logic lives in module services so auth, data access, and transactions remain testable and easy to evolve.
