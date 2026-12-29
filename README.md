# Training Tracker

A training tracker for planning, logging, and reviewing workouts.

## Product documentation

[`docs/product-overview.md`](docs/product-overview.md) is the maintained, high-level product and architecture reference. It distinguishes implemented setup from selected/proposed direction and unresolved requirements; the linked specifications and ADRs remain detailed companion documents.

## Workspace

This repository is an Nx monorepo using Node.js 24, Yarn 1, and TypeScript. Applications live in `apps/` and reusable code lives in `libs/`.

### Prerequisites

- Node.js `24.x` (see `.nvmrc`)
- Yarn `1.22.22`

### Getting started

```bash
yarn install
yarn nx show projects
yarn nx dev web
yarn nx serve api
```

The API starter is available at `http://localhost:3000`.
The React/Vite web app is available at `http://localhost:4200`.

### Web translations

The web app uses `i18next` and `react-i18next` for UI translations. Polish (`pl`) is the default language and English (`en`) is available from the language selector. Add or update locale resources in `apps/web/src/i18n.ts` and use `useTranslation()` in React components for translated UI strings; avoid embedding user-facing copy directly in new components.

### Run with Docker Compose and Nginx

Docker Compose builds the PWA and NestJS API, serves the static PWA through Nginx, and routes requests under `/api/` to the API. It also starts PostgreSQL on the private Compose network and stores database files in the persistent `postgres_data` volume. Only Nginx is published to the host; neither the API nor database ports are exposed. The API waits for PostgreSQL to pass its readiness check and uses `DATABASE_URL` to connect.

```bash
docker compose up --build
```

Open `http://localhost:8080`; the API health response is available at `http://localhost:8080/api/`. Set `HTTP_PORT` to change the host port. For local development, the default database is `training_tracker` with user `training_tracker` and password `training_tracker_local`; override these with `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD`. If you change the database/user/password, also set a matching `DATABASE_URL` for the API. These defaults are for local development only and must not be used in production.

To create/apply a Prisma migration during local development, start PostgreSQL and run the opt-in migration service:

```bash
docker compose up -d postgres
docker compose --profile development run --rm migrate
```

The first run creates `apps/api/prisma/migrations/` and applies the initial schema; keep the generated migration files in source control. Later runs apply pending migrations. This uses `prisma migrate dev` and is for development only; do not use it as a production startup or deployment migration step.

Stop the stack with `docker compose down`; the named database volume is retained. To permanently delete the local database contents as well, run `docker compose down --volumes`.

### Common commands

```bash
yarn nx build api
yarn nx build web
yarn nx build shared-types
yarn nx run-many --target=build --all
yarn nx e2e web
yarn nx open-cypress web
yarn nx test api
yarn nx test web
yarn lint
yarn format:check
yarn nx graph
```

Nx caches build outputs and builds project dependencies before their consumers.
The API uses Jest for unit tests; the web app uses Vitest. Test files use the `*.spec.ts` or `*.test.ts` naming convention. Cypress e2e tests are in `apps/web/e2e/e2e/` and run against the Vite dev server started by Nx; use `yarn nx e2e web` for headless runs or `yarn nx open-cypress web` to open the Cypress runner.

ESLint checks JavaScript and TypeScript files across the workspace. Prettier formats supported source, configuration, and documentation files using the root `.prettierrc.json` settings. Run `yarn format` to apply formatting or `yarn format:check` to verify it without changes; generated output, dependencies, and coverage reports are excluded.

### Web tests

Unit tests use Vitest, jsdom, and Testing Library. Cypress runs browser end-to-end tests against the Vite dev server:

```bash
yarn test:web
yarn e2e:web
yarn e2e:web:open
```

Add unit tests under `apps/web/src` with `.spec.tsx` or `.test.tsx` names, and add browser tests under `apps/web/e2e/e2e`.

### Test coverage goals

Aim for **around 100% unit-test coverage of application-owned business logic**, especially decision branches, validation, error handling, and authorization-sensitive behavior. Treat this as a quality target rather than a reason to test framework/generated code or write brittle tests solely to raise a percentage; report meaningful uncovered cases and exceptions. Coverage reporting is configured, but no workspace coverage threshold is enforced.

Jest coverage is collected by `yarn nx test api` and writes text, HTML, and LCOV reports under `coverage/apps/api` (open `coverage/apps/api/index.html` for the HTML report). Cypress E2E coverage instruments app source only in Vite's development server and writes text, HTML, and LCOV reports under `coverage/apps/web-e2e`; production builds are not instrumented. Open `coverage/apps/web-e2e/index.html` for the HTML report. Reports reflect only code reached by the executed tests; Cypress coverage is source-code coverage, not a measure of user-journey completeness.

For Cypress E2E tests, aim to cover **all critical user journeys and their important success, failure, and permission paths**, rather than 100% of source lines. E2E tests verify behavior across the browser and application boundary, so they complement unit tests instead of replacing their line/branch coverage. Add tests as real training workflows are implemented, and keep each test focused on user-visible outcomes.

## Azure deployment foundation

`infra/azure/main.bicep` provisions the initial Azure layout:

- Azure Static Web Apps Free for the public PWA.
- A Linux App Service B1 plan hosting the NestJS HTTPS API and a PostgREST container, both with outbound VNet integration.
- A VNet with separate delegated subnets for App Service and PostgreSQL.
- PostgreSQL Flexible Server with public networking disabled and a private DNS zone.
- Application Insights and optional HTTP logging are not configured.

The API currently only returns a health-check response, and the web app contains prototype/mock views rather than production training workflows. This infrastructure does not yet provide those features or a completed database integration. Before production, implement the actual API and use a least-privilege PostgreSQL application role; the template deliberately does not pass the database administrator password to the API. See the [product overview](docs/product-overview.md) for the distinction between current setup and planned product behavior.

### Provision Azure resources

Install and sign in to Azure CLI, create a resource group in a region that supports all selected SKUs, then deploy the template. Resource names must be globally unique where Azure requires it. Keep the database password in a secret manager or shell prompt; do not put it in a committed parameter file.

Before deploying PostgREST, provision its dedicated PostgreSQL roles and API schema using a private administrative connection. Run the idempotent SQL script against the application database:

```bash
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f infra/azure/provision-postgrest-roles.sql
```

The script creates or normalizes `web_anon` (`NOLOGIN`) and `authenticator` (`LOGIN NOINHERIT`), removes elevated role attributes, grants the role membership PostgREST needs, and creates `api` with usage-only access. It does not grant table or function privileges. Set the `authenticator` password separately with `\password authenticator` in `psql`, then use it in the secure `postgrestDatabaseUrl` deployment parameter (include `sslmode=require`; URL-encode special characters in credentials). Use a separate random JWT signing secret of at least 32 characters for `postgrestJwtSecret`; never reuse the database password. Publish only explicitly reviewed views/functions in `api` and grant the minimum required privileges. Do not grant access to Prisma's `public` schema. PostgreSQL grants `EXECUTE` on new functions to `PUBLIC` by default, so revoke that default for the role that creates API functions, and grant execution only to intended PostgREST roles.

Run the integration test against a disposable PostgreSQL database where the connecting role can create/alter roles and schemas. It applies the provisioning script twice, then checks role attributes, membership, and schema privileges:

```bash
POSTGREST_ROLES_TEST_DATABASE_URL='postgresql://...' bash infra/azure/test-provision-postgrest-roles.sh
```

PostgREST is configured to expose only `api` and defaults unauthenticated requests to `web_anon`, which has no table privileges by default. It is a separately provisioned endpoint and is not part of the PWA's application-data path. Do not send Entra tokens to its current shared-HMAC configuration or expose application data through it; any future use requires a separate security design. See [ADR 0010](docs/adr/0010-authentication-architecture.md).

```bash
read -s PG_ADMIN_PASSWORD
az deployment group create \
  --resource-group <resource-group> \
  --template-file infra/azure/main.bicep \
  --parameters location=<azure-region> \
    staticWebAppName=<unique-static-site-name> \
    apiAppName=<unique-api-name> \
    postgrestAppName=<unique-postgrest-name> \
    postgresServerName=<unique-postgres-name> \
    postgresAdminPassword="$PG_ADMIN_PASSWORD" \
    postgrestDatabaseUrl=<secret-postgresql-connection-uri> \
    postgrestJwtSecret=<secret-random-jwt-signing-key>
unset PG_ADMIN_PASSWORD
```

Use the deployment outputs for the HTTPS API, PostgREST, and web URLs. Build the projects with `yarn nx build api` and `yarn nx build web`, then deploy `dist/apps/api` to the API App Service and `dist/apps/web` to Static Web Apps using the Azure deployment workflow/tool of your choice. The PostgREST container is provisioned separately by the template. The current PWA has no API client or API URL setting; add that integration before expecting the frontend to call either API.

Custom DNS is not bound automatically: add and validate the chosen hostname in Static Web Apps, then configure the DNS records at your DNS provider. Domain ownership and the DNS provider were not supplied, so no DNS zone or record is created by this template.

Azure Database for PostgreSQL Flexible Server requires automated backups with at least seven days of retention; the template sets the minimum, disables geo-redundant backup, and disables high availability. This cannot be configured as “no backups.” Azure may retain platform/service logs independently of the optional application and diagnostic logs omitted here.
