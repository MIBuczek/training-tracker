---
name: training-tracker-azure-postgrest
description: Use when editing Azure Bicep deployment, private networking, PostgreSQL access, PostgREST configuration, or its role-provisioning scripts.
---

# Training Tracker Azure and PostgREST

Use this skill for `infra/azure/` changes, including `main.bicep`, PostgREST role provisioning, and infrastructure documentation. The template is a deployment foundation, not evidence that resources are deployed.

## Architecture constraints

- Keep the PWA and user-facing API available over HTTPS; the mobile browser does not join the Azure VNet. Keep PostgreSQL private and connect to it from backend services over the configured private network.
- Preserve PostgreSQL public access being disabled, private DNS resolution, and required VNet integration/delegation. Do not add a VPN Gateway for ordinary PWA-to-API traffic.
- The NestJS API and PostgREST are distinct services. PostgREST exposes only the intended `api` schema; do not expose Prisma's `public` schema or assume PostgREST is proxied through NestJS.
- Avoid changing SKU, backup, logging, DNS, or network assumptions without checking current configuration and documenting cost/availability implications. Azure PostgreSQL enforces a minimum backup retention; do not promise a no-backup configuration.

## Secrets and database privileges

- Never put passwords, database URIs, JWT keys, tokens, or populated secret parameter files in source control or command output. Use secure deployment parameters/secret management and distinct credentials for admin, application, and PostgREST roles.
- Keep PostgREST roles least-privileged. The provisioning script intentionally gives `web_anon` and `authenticator` usage on `api` but no table/function privileges; do not broaden grants implicitly.
- Review ownership, `PUBLIC` privileges (including default function execution), row-level security, and exposed objects before granting PostgREST access. Grant only the reviewed objects and operations required.
- Never run `infra/azure/test-provision-postgrest-roles.sh` against production or an unspecified database. It creates/alters roles and schemas; use only a disposable isolated test database via `POSTGREST_ROLES_TEST_DATABASE_URL`.

## Validation and deployment claims

- For Bicep edits, build/validate the template with `az bicep build --file infra/azure/main.bicep --stdout` when Azure CLI is available, and inspect the affected resource dependencies and secure parameters.
- For SQL script changes, review idempotence and least-privilege outcomes. Run the integration script only when `psql` and an explicitly disposable database are configured; otherwise report that live DB validation was not run.
- Use `git diff --check` for whitespace validation. Do not deploy, bind DNS, or create cloud resources unless explicitly requested and the subscription, region, resource names, and secrets are intentionally provided.
- State whether validation was template-only, database-backed, or an actual deployment. Never imply deployment or live connectivity from a successful local build.
