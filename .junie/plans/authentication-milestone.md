---
sessionId: session-261226-170600-1w6x
---

# Requirements

### Goal
Deliver secure user sign-in for the mobile-first PWA using Microsoft Entra External ID as the identity broker, with Google and Microsoft sign-in and SMS used as MFA where configured.

### Scope
- Add Google and Microsoft sign-in entry points in the web app.
- Establish/login-or-link a local `User` record and preserve the app’s server-owned role model.
- Validate Entra-issued JWT access tokens in NestJS and protect authenticated API routes.
- Define sign-out, token renewal/expiry, unauthorized behavior, account recovery, and authorization tests.
- Do not implement custom OTP generation or phone-number-only SMS sign-in in this milestone. Entra External ID currently supports SMS for MFA/password reset, not primary first-factor sign-in.

### Acceptance Criteria
- Users can authenticate through configured Google or Microsoft identity providers using Entra-managed flows.
- The API rejects missing, expired, malformed, or incorrectly issued/audienced tokens; user roles are never trusted from browser-supplied values.
- A successful identity maps to one local user record without silently merging accounts based only on matching email.
- Sign-out and expired-session UX are defined and tested; secrets and tokens are not logged.
- SMS MFA behavior is documented/configured as an Entra policy, with any phone collection clearly tied to that challenge rather than a standalone login button.

# Technical Design

### Current Implementation
- `apps/web/src/app/app.tsx` is still the Nx welcome screen; no routing, login UI, or auth client exists.
- `apps/api/src/app/app.module.ts` imports only `PrismaModule` and registers `HealthController`; there are no auth modules, guards, or JWT validation.
- `apps/api/prisma/schema.prisma` contains a minimal `User` model with unique email and `COACH`/`TRAINEE` role, but no external identity subject/provider fields.
- Azure resources are described in `infra/azure/main.bicep`; identity-provider registration and secrets are not currently configured.

### Key Decisions
- Use Entra External ID as the OIDC broker for Google and Microsoft providers; use an established OIDC client library in the React app and Microsoft-supported JWT validation libraries in NestJS rather than implementing protocol/token cryptography.
- Use the identity provider for primary authentication and MFA policy. SMS is an MFA step, not a separate phone-first login option under the current External ID capability.
- The web client sends access tokens to the NestJS API; the API validates issuer, audience, signature/key rotation, expiry, and required claims, then resolves local identity and enforces local roles.
- Keep local role assignment server-side. Do not derive `COACH`/`TRAINEE` authorization from editable profile or unverified token input.

### Proposed Changes
- Add an accessible mobile-first sign-in screen in `apps/web`, with separate Google and Microsoft actions and clear handling for pending, failed, cancelled, and signed-out states.
- Add API auth module/service/guard and a protected identity/profile endpoint; leave health behavior usable for health checks.
- Extend Prisma identity mapping with a stable provider subject/issuer identifier and migration; explicitly decide safe account linking and new-user role defaults before enabling enrollment.
- Configure Entra app registrations, redirect/logout URLs, supported audiences/issuers, provider setup, SMS MFA policy, and secret/config delivery for each environment without committing credentials.

### Risks
- Provider account linking by email alone can cause account takeover or accidental merges; require a verified linking flow or stable issuer+subject mapping.
- A mobile PWA must handle redirects, app return paths, refresh/expiry, and service-worker caching carefully; never cache tokens or private user responses.
- Direct browser-to-PostgREST auth is not part of this design; keep the API as the protected application boundary unless separately designed.

# Testing

### Validation Approach
- API Jest tests: validate accepted and rejected JWT conditions, missing claims, identity mapping, role enforcement, and unauthenticated access; use fixed test keys/claims and never real credentials.
- Web Vitest tests: render accessible provider actions and cover loading, cancellation, failure, and signed-out states with an auth-client mock.
- Cypress E2E: verify login entry points and protected-route behavior with a deterministic test identity/stub; do not make automated CI depend on a live Entra tenant or real SMS delivery.
- Validate Prisma schema/client and migration generation separately from applying migrations; apply only against an explicitly intended development database.
- Complete a manual tenant smoke test for configured Google/Microsoft redirects and SMS MFA before production rollout; automated tests alone cannot prove tenant configuration or SMS delivery.

# Delivery Steps

###   Step 1: Establish Entra identity configuration and local account contract
The Entra tenant setup and local identity mapping contract are defined and ready for application integration.
- Configure Entra External ID application/client registrations, Google and Microsoft identity providers, allowed redirect/logout URLs, and environment-specific settings.
- Define stable issuer/subject mapping, account-linking policy, new-user enrollment behavior, and server-owned default role; document SMS as MFA only.
- Extend `apps/api/prisma/schema.prisma` with external identity mapping and create a Prisma migration, preserving existing user roles and uniqueness constraints.
- Add tests for identity mapping, duplicate identities, and safe linking/default-role behavior.

###   Step 2: Build the mobile-first sign-in and session experience
The PWA presents Google and Microsoft sign-in and handles authenticated, expired, and signed-out states.
- Replace the welcome-only content in `apps/web/src/app/app.tsx` with sign-in and authenticated shell states using the chosen OIDC client integration.
- Add provider actions, redirect return handling, cancellation/error feedback, sign-out, and token/session renewal or expiry handling.
- Keep access tokens and private responses out of service-worker precache and diagnostic output.
- Add focused Vitest component/auth-flow tests and Cypress coverage using a deterministic mocked identity flow.

###   Step 3: Protect NestJS endpoints with Entra JWT validation
NestJS authenticates API requests using verified Entra access tokens and applies local user/role authorization.
- Add an auth module/provider and guard in `apps/api/src/app/`, validating signature and key rotation, issuer, audience, expiry, and required claims through maintained OIDC/JWT libraries.
- Resolve validated issuer/subject to the local Prisma user; expose a protected current-user endpoint and retain the health endpoint’s health-check behavior.
- Add role/permission checks based on server-side user data; reject invalid tokens and avoid trusting client-provided roles.
- Add Jest tests for valid and invalid tokens, authorization denial, user lookup/mapping, and safe error responses.

###   Step 4: Verify end-to-end auth configuration and rollout safeguards
Authentication works across the configured PWA, Entra tenant, API, and local user database with documented operational safeguards.
- Verify full redirect/sign-out flows for Google and Microsoft using a configured test tenant and test accounts; check SMS MFA only when tenant policy requires it.
- Test expiry/renewal, API unauthorized responses, wrong audience/issuer, and newly enrolled versus existing users.
- Document environment variables, secret storage, redirect URLs, account recovery/support path, and deployment sequencing in project guidance.
- Run relevant web/API tests, type checks, builds, Prisma validation, and an isolated migration check; report any tenant-dependent validation not performed.