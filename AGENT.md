# Agent Guide

## Project overview

Training Tracker is an Nx monorepo for a mobile-first installable training-management PWA. Applications are under `apps/`, shared code under `libs/`, and Azure infrastructure under `infra/azure/`. Read `README.md` for current setup/deployment instructions and verify configuration in the relevant project files before changing behavior.

## Documentation language

- Write all project documentation in English, regardless of the language used in requests or discussions. This applies to new documentation and edits to existing documentation; keep code identifiers and established product terms unchanged where appropriate.

## Toolchain and commands

- Node.js `24.x` is required (`package.json` engine range is `>=24.0.0 <25.0.0`); Yarn `1.22.22` is the package manager.
- Install dependencies with `yarn install`.
- Discover Nx projects with `yarn nx show projects` and inspect targets with `yarn nx show project <name>`.
- Run the web app with `yarn nx dev web` (normally `http://localhost:4200`) and the API with `yarn nx serve api` (normally `http://localhost:3000`).
- Build with `yarn nx build web`, `yarn nx build api`, or `yarn nx run-many --target=build --all`.
- Lint JavaScript/TypeScript with `yarn lint`; format the workspace with `yarn format` or check formatting without edits with `yarn format:check`.
- Web unit tests: `yarn nx test web` or `yarn test:web` (Vitest, jsdom, Testing Library).
- API unit tests: `yarn nx test api` or `yarn test:api` (Jest).
- Browser tests: `yarn nx e2e web` or `yarn e2e:web`; open Cypress with `yarn nx open-cypress web` or `yarn e2e:web:open`.
- Coverage goal: target around 100% unit coverage for application-owned business logic; for E2E, cover all critical user journeys and meaningful outcomes, not every source line. Coverage reporting/thresholds are not currently configured; do not claim a measured percentage.
- Prisma client generation: `yarn db:generate`. Local schema migration: `yarn db:migrate` (requires a configured `DATABASE_URL`).
- Check the README and Nx target configuration for the current command names if scripts change.

## Stack and architecture decisions

- **Workspace:** Nx 23, TypeScript, Yarn workspaces.
- **Web:** React 19 + TypeScript + Vite 7 in `apps/web`; mobile-first styling uses Tailwind CSS v4. The PWA uses `vite-plugin-pwa`, a web manifest, and generated service worker. shadcn/ui is configured as copy-in components over Tailwind, with Radix primitives and a starter Button; add only needed components.
- **Web tests:** Vitest for unit/component tests; Cypress for browser end-to-end tests. Keep test files alongside web source as `*.spec.tsx`/`*.test.tsx`; Cypress specs are under `apps/web/e2e/e2e/`.
- **API:** NestJS 11 in `apps/api`, using PostgreSQL through Prisma 6. The Prisma schema is `apps/api/prisma/schema.prisma`; Nest providers/modules are under `apps/api/src/app/`. Jest is the API unit-test runner.
- **Database API:** PostgREST is a separate HTTPS service in the Azure template, not a NestJS proxy. It exposes only the `api` schema and uses `authenticator`/`web_anon`; provisioning is in `infra/azure/provision-postgrest-roles.sql`.
- **Cloud:** `infra/azure/main.bicep` is an infrastructure foundation for Azure Static Web Apps Free, an App Service B1 plan for the API and PostgREST, and PostgreSQL Flexible Server using private networking/DNS. The API and PostgREST have outbound VNet integration; PostgreSQL public access is disabled.

These are the selected baseline, not a reason to expand scope unnecessarily. Keep domain rules in authoritative API/server code, enforce access and capacity server-side, and use transactions and tests for concurrent bookings. Keep the PWA mobile-first and accessible. PWA installability relies on HTTPS, a valid manifest, and service-worker behavior; test install/update behavior in target browsers. Treat booking and balance actions as online-first unless offline conflict and authorization behavior is explicitly designed.

## Security and Azure constraints

- Never commit credentials, database URLs, JWT signing keys, or parameter files containing secrets. Use secret parameters/secret management and keep database-admin credentials separate from app credentials.
- Keep PostgreSQL private; only backend services should connect to it. Public mobile clients use HTTPS endpoints and do not join the Azure VNet or need a VPN.
- PostgREST currently has no table/function grants by default. Preserve least privilege: expose only reviewed API objects, do not expose Prisma's `public` schema, and review PostgreSQL's default `PUBLIC` function execution privileges.
- Run `infra/azure/test-provision-postgrest-roles.sh` only against a disposable isolated database via `POSTGREST_ROLES_TEST_DATABASE_URL`; it needs a role able to create/alter roles and schemas.
- Azure PostgreSQL Flexible Server enforces a minimum seven-day automated backup retention; “no backups” is not supported by this template/service configuration. Optional application/diagnostic logging is omitted, but Azure may retain platform/service logs.
- Azure resources and DNS are not automatically deployed/bound by editing Bicep. Deployment needs an Azure subscription, supported region, unique resource names, secrets, and domain ownership/configuration as appropriate. Confirm current prices and SKU/networking requirements before provisioning.

## Current limitations / do not assume

- The web screen is still the Nx welcome starter; no training workflow UI or PWA-to-API client/base-URL configuration is implemented.
- The NestJS API currently provides a health endpoint and the initial Prisma `User`/`UserRole` schema; there are no implemented training, schedule, booking, absence, or payment features.
- PostgREST is configured as infrastructure, but its roles initially have no table/function permissions and application data is not published through it.
- Azure infrastructure is a template, not deployed resources. Custom DNS is a separate manual setup. No live database integration or credentials are checked into the repository.
- Do not claim production readiness, deployed resources, live database connectivity, or complete feature behavior without verifying them.

## Setup and change history

The repository was progressively established with these decisions and additions:

1. Selected React + TypeScript + Vite for the mobile-first PWA in the existing Nx/TypeScript workspace; selected NestJS + PostgreSQL + Prisma for the API and persistence.
2. Added the Nx-managed React/Vite web application and Node/TypeScript API workspace setup, plus local build/development guidance.
3. Added PWA metadata, manifest, app icon, service-worker generation, and app-shell precaching.
4. Added the Azure Bicep foundation for public HTTPS web/API access with PostgreSQL private networking and private DNS; adapted the API to listen on the platform `PORT`. The database is not publicly exposed.
5. Replaced the API starter handler with NestJS, a health controller/module, Prisma service/module, and initial PostgreSQL user/role schema. Added Prisma generate/migrate scripts.
6. Added the separate PostgREST container/configuration to Azure and documented its private database connection and secure configuration.
7. Added idempotent SQL provisioning for the `web_anon` and `authenticator` roles plus restricted `api` schema, and an opt-in PostgreSQL integration test for provisioning.
8. Added Tailwind CSS v4 and shadcn/ui-compatible configuration, theme tokens, utility helper, and starter Button component.
9. Added Vitest/Testing Library web unit tests, Cypress web E2E configuration/smoke test, and Jest API test configuration/health-controller test.
10. Replaced deprecated Nx Vite TS-path and asset-copy plugins with `vite-tsconfig-paths` and Vite's native `publicDir` configuration.
11. Documented local workflows, tests, and Azure/PostgREST setup in `README.md`.

Treat this list as a summary of the established setup, not an instruction to redo these changes. Before modifying anything, inspect current files and Git status; this workspace may contain user changes. Preserve unrelated work and follow the existing code style and Nx conventions.

## Agent skills

Project-specific skills are documented under `.junie/skills/`. Read the matching `SKILL.md` when its task applies, alongside this guide and the relevant project configuration:

- `training-tracker-web`: React/Vite PWA, Tailwind/shadcn UI, accessibility, and web test workflows.
- `training-tracker-api`: NestJS/Prisma API changes, PostgreSQL schema/migrations, and Jest coverage.
- `training-tracker-azure-postgrest`: Azure Bicep and PostgREST changes, private networking, and database privilege safeguards.

Skills provide task-specific workflow guidance; verify actual project behavior/configuration before relying on assumptions, and follow the repository safety constraints above.
