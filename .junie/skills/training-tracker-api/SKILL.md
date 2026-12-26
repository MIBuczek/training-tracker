---
name: training-tracker-api
description: Use when changing the Training Tracker NestJS API, Prisma models/services, PostgreSQL migrations, or API Jest tests.
---

# Training Tracker API and data layer

Use this skill for API work in `apps/api/` and related shared API types. The current backend is NestJS with Prisma and PostgreSQL; verify the repository state before assuming any domain feature is implemented.

## Before changing code

- Read `AGENT.md`, the relevant `README.md` sections, `apps/api/project.json`, and nearby module/service/spec files.
- Keep responsibilities in Nest modules/providers/controllers consistent with existing patterns. Keep persistence access in injectable services rather than controller logic.
- Inspect `apps/api/prisma/schema.prisma` and existing migrations before changing data shape. Prisma's database schema is currently separate from the PostgREST `api` schema.

## Data integrity and security

- The API is authoritative for identity, authorization, booking capacity, absences, and balances; never trust client-supplied permissions or calculated balances.
- Use database constraints and transactions for related writes and concurrent operations (especially capacity-limited reservations). Consider retries, duplicate requests, and rollback behavior.
- Validate and normalize external input at the API boundary, and return only fields the caller is permitted to see.
- Never log credentials, tokens, connection strings, or sensitive personal/payment data. Do not add secrets to code, tests, fixtures, or committed config.
- Keep application DB access least-privileged. Do not reuse the database administrator or PostgREST authenticator account for the NestJS application.

## Schema and test workflow

- Add or update Jest tests for changed behavior, including authorization and negative cases; cover transaction/concurrency-sensitive rules at an appropriate integration level when infrastructure is available.
- Aim for near-100% unit coverage of application-owned business logic, including branches and error paths, without adding brittle tests solely to inflate a metric. Coverage reporting is not currently configured; do not claim a measured percentage.
- For schema changes, update the Prisma schema and generate/check migrations using the repository scripts. `yarn db:generate` generates the client; `yarn db:migrate` requires a configured database and should only be used against the intended development database.
- Do not run destructive migrations or integration tests against an unspecified database. No live database should be assumed available.
- Run focused tests with `yarn nx test api`, then `yarn nx typecheck api` and/or `yarn nx build api` as appropriate. Confirm the API still listens on the platform-provided `PORT`.
- Clearly distinguish schema validation/client generation from applying a migration or testing a live DB connection.
