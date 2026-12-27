---
sessionId: session-261226-170600-1w6x
---

# Requirements

This document is the initial four-workstream implementation plan. The complete current milestone is tracked by [GitHub issues #1–#10](https://github.com/MIBuczek/training-tracker/milestone/1); architecture decisions are recorded in [ADR 0010](../../docs/adr/0010-authentication-architecture.md). Keep this plan as a core-flow implementation guide, not as the complete inventory of milestone work.

### Goal

Deliver secure user sign-in for the mobile-first PWA using Microsoft Entra External ID as the identity broker, with Google and Microsoft sign-in and SMS used as MFA where configured.

### Scope

- Add Google and Microsoft sign-in entry points in the web app.
- Resolve a local `User` identity only according to the enrollment/linking policy defined in issue #2; preserve the app’s server-owned role model.
- Validate Entra-issued JWT access tokens in NestJS and protect authenticated API routes.
- Define sign-out, token renewal/expiry, unauthorized behavior, account recovery, and authorization tests.
- Do not implement custom OTP generation or phone-number-only SMS sign-in in this milestone. Treat SMS capability as tenant-policy-dependent and verify current Microsoft support before configuring it; it is not a standalone phone sign-in button.

### Acceptance Criteria

- Users can authenticate through configured Google or Microsoft identity providers using Entra-managed flows.
- The API rejects missing, expired, malformed, or incorrectly issued/audienced tokens; user roles are never trusted from browser-supplied values.
- A successful identity resolves to a local user only under the approved enrollment/linking policy, without silently merging accounts based only on matching email.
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
- Use the identity provider for primary authentication and MFA policy. SMS is considered only as a tenant-configured MFA step, not a separate phone-first login option; verify current provider capabilities before configuration.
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
- Complete a manual tenant smoke test for configured Google/Microsoft redirects and any SMS MFA supported by the tenant policy before production rollout; automated tests alone cannot prove tenant configuration or SMS delivery.

# Delivery Steps

### ✓ Step 1: Align project documentation with the auth milestone

The plan identifies ADR 0010 and the full milestone scope, and no longer implies implicit account provisioning.

- Link ADR 0010 and make clear the original four core implementation workstreams do not cover the whole milestone; issues #5–#9 own role governance, resource authorization, hardening/privacy, Azure/CORS/API URL, and local/test identity work.
- Replace implicit login-or-link language with policy-driven local-user resolution and clarify SMS capability is tenant-dependent.
- Document atomic/idempotent local-user lifecycle, fail-closed production auth config, and the PostgREST trust boundary in ADR 0010.

### ✓ Step 2: Correct ADR index and issue references

The ADR records the reviewed details and its numbering convention; milestone issues consistently point to ADR 0010.

- Add an ADR index and explain the existing `0010` identifier convention.
- Update #1–#4 cross-references; ensure issue #3 adopts MSAL `sessionStorage` and clarifies per-tab behavior.
- Add the ADR reference to issues #2 and #8 where its decisions are implemented.

### ✓ Step 3: Verify documentation and GitHub issue updates

The ADR index, plan, ADR, and milestone issue references agree on the accepted auth architecture and reviewed safeguards.

- Confirm issues #1–#4 reference ADR 0010 and issue #3 specifies the per-tab `sessionStorage` approach.
- Confirm issues #2 and #8 reference ADR 0010 and describe identity lifecycle/configuration constraints accurately.
- Run formatting/whitespace checks on the changed documentation and reread the updated issue bodies.

### Core implementation sequence (tracked by GitHub issues)

- Establish Entra identity configuration and local account contract (issue #2), including safe linking/enrollment and the Prisma identity mapping.
- Build the PWA sign-in/session UX (issue #3) and protect NestJS endpoints with Entra JWT validation (issue #1), following ADR 0010.
- Complete integration and rollout safeguards (issue #4); issues #5–#9 track role governance, resource authorization, hardening/privacy, Azure/CORS/API URL, and local/test identity work.
