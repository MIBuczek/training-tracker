# ADR 0010: Authentication architecture, token handling, and PostgREST boundary

- **Status:** Proposed for review
- **Date:** 2026-12-27
- **Related issues:** [#1](https://github.com/MIBuczek/training-tracker/issues/1), [#2](https://github.com/MIBuczek/training-tracker/issues/2), [#3](https://github.com/MIBuczek/training-tracker/issues/3), [#4](https://github.com/MIBuczek/training-tracker/issues/4), [#5](https://github.com/MIBuczek/training-tracker/issues/5), [#6](https://github.com/MIBuczek/training-tracker/issues/6), [#7](https://github.com/MIBuczek/training-tracker/issues/7), [#8](https://github.com/MIBuczek/training-tracker/issues/8), [#9](https://github.com/MIBuczek/training-tracker/issues/9), [#10](https://github.com/MIBuczek/training-tracker/issues/10)
- **Decision owners:** Training Tracker maintainers

**Document role:** Authentication-specific architecture decision companion to the [Training Tracker product overview](../product-overview.md), which summarizes the product-wide architecture and current implementation status.

## Context

The Training Tracker is a React/Vite installable PWA with a NestJS API, Prisma/PostgreSQL persistence, and a separately configured PostgREST service. Authentication is not yet implemented. The product needs Google and Microsoft sign-in, server-enforced `ADMIN` and `USER` roles, a safe account-linking policy, and a defined session experience. Entra External ID is the selected identity broker; SMS MFA is not in launch scope.

These choices affect the browser's OIDC flow, the API's token audience and validation, local development/testing, and whether PostgREST can accept identity-provider tokens. They should guide implementation issues #1–#4 and related milestone work #5–#9.

## Decision

### Client and identity-provider flow

Use a **browser-based SPA with Microsoft Authentication Library (MSAL) for React**. Microsoft Entra External ID brokers the Google and Microsoft provider flows and owns authentication, MFA, and account-recovery challenges supported by the tenant. The PWA offers Google and Microsoft actions; it does not offer a phone-only sign-in button. A phone number is collected only when required by an Entra-managed challenge or recovery flow, with the purpose made clear to the user.

Do not introduce a backend-for-frontend (BFF) in this milestone. The browser obtains an **access token intended for the NestJS API** and sends it to the API over HTTPS as a bearer token. ID tokens are for the client sign-in session and must not be used as API credentials.

### App registrations and API boundary

Use separate Entra registrations for the SPA client and the NestJS API resource. The API registration exposes a delegated scope (for example, `access_as_user`); the SPA requests that scope, and the required consent is granted for the environment. Configure environment-specific authorities/issuers, API audience, SPA redirect and post-logout redirect URIs, and allowed web origins. Confirm the exact issuer, audience, and claim shape against the configured External ID tenant before enabling production validation.

NestJS is the only application data boundary for the web client in this milestone. The API validates Entra **access tokens** using the configured issuer, audience, signature/JWKS key rotation, expiry, and required access-token claims, then resolves the stable issuer/subject pair to a local user. Authorization uses server-side user/role data; browser state and identity-provider profile claims never assign local roles.

The browser does **not** call PostgREST directly. The existing PostgREST configuration uses a shared HMAC JWT secret; that is not interchangeable with Entra's asymmetric JWKS-signed tokens. Do not send Entra tokens to PostgREST or treat its current configuration as validated for Entra tokens. Until a separate design is approved, retain the no-table-grants posture for `web_anon` and `authenticator`, keep PostgREST's HMAC secret independent of Entra configuration, and do not expose application data through PostgREST. Any future direct PostgREST access requires a separate design for asymmetric key verification, claim-to-PostgreSQL-role mapping, row-level security, and privilege review.

### Browser session and state management

- Use MSAL as the sole owner of authentication state and token acquisition/renewal. Use its redirect flow for PWA sign-in/sign-out and handle redirect return before protected API calls.
- Start with MSAL's `sessionStorage` cache for the SPA. It is per-tab; cross-tab sign-in relies on the Entra browser session and must not be mistaken for shared application storage. Do not add a custom token persistence layer, copy tokens into Redux/Zustand, or store tokens in application-managed `localStorage`. Treat browser storage as exposed to same-origin script execution; this choice does not replace XSS prevention or a Content Security Policy.
- Keep authentication/session state in MSAL. Use **TanStack Query** for API/server state when API data fetching is introduced, and ordinary React state for component-local UI state. Do not add Redux solely for authentication. Add a lightweight client-state store such as Zustand only if a real, shared client-only state use case emerges; do not persist auth tokens or private server data in it.
- On reload or redirect return, restore the MSAL account/session and acquire an API access token through MSAL. Handle silent acquisition failure/expiry by returning the user to an interactive sign-in path; handle API `401` as an expired/invalid session and `403` as authenticated but unauthorized. Never log tokens or sensitive claims.
- Do not cache authenticated API responses or tokens in the service worker, app-shell precache, or offline storage. Private screens must not become available from stale cached responses after sign-out or while offline. Multi-tab behavior should follow MSAL account events and be covered by tests; sign-out clears the MSAL session and returns to the configured public route.

### Local identity and local development

Persist identity by the validated `(issuer, subject)` pair, not by email alone. A matching verified email from another provider must not silently merge accounts; link another provider only through an authenticated, explicit account-linking flow. Invitations accept only the exact Entra-verified invitation email. Enrollment remains invitation-only: the admin creates a pending local user, and the first successful sign-in with the matching verified email accepts and activates that same user. A valid identity without an active local user, or a suspended/deactivated user, cannot access protected features; show support guidance directing the user to an administrator. The single local role is `ADMIN` or `USER`, managed by admins and never granted from a browser-supplied value or provider claim.

Bootstrap the first administrator from a deployment-configured email allowlist. Disable the allowlist after successful bootstrap; if all admins lose access, use an operator-led recovery procedure. App name, logo, and theme are supplied through non-secret public runtime JSON, separate from the bootstrap allowlist and other secrets. Any remaining tenant/deployment secret contract must be specified before implementation; do not commit secrets to the repository.

Automated tests must not depend on a live Entra tenant or real SMS. Use deterministic MSAL mocks for web tests and fixed test keys/claims or a controlled test JWKS for API tests. If a local development identity mode is introduced, it must be isolated to non-production configuration and fail closed when production settings are active; never accept unsigned or user-forged test tokens in deployed environments.

Production API startup must fail closed if the Entra authority/issuer, API audience, or required scope configuration is missing, malformed, or inconsistent. Public liveness/health checks may remain available without authentication, but this exception does not permit the API to serve protected routes with incomplete auth configuration.

## Alternatives considered

### BFF with server-managed session cookie

A BFF could keep provider tokens out of browser-accessible storage and use `HttpOnly`, `Secure`, `SameSite` cookies. It also adds a server-side session store, CSRF protections, cookie-domain/deployment coordination, and more operational work across the current SPA/API setup. Revisit if the threat model or deployment requirements make browser-held MSAL tokens unacceptable.

### Browser calls to Google/Microsoft directly

Direct provider integration would make the application own multiple OIDC configurations, identity linking, token validation/exchange, and provider-specific edge cases. Entra External ID is already the chosen broker, so this duplicates responsibility and complicates consistent MFA and recovery.

### Redux or custom persistent auth store

Redux is not needed to hold MSAL's authentication state. Copying tokens into another store creates duplicate sources of truth and risks accidental persistence or diagnostic exposure. TanStack Query is a better fit for remote API data, while React state is sufficient for local UI state.

### Entra token directly to PostgREST

This would require reworking the existing PostgREST JWT verification and PostgreSQL role/authorization design. It is explicitly out of scope until a dedicated review establishes JWKS verification, claim mapping, RLS, and least-privilege grants.

## Consequences

### Positive

- Entra centralizes Google/Microsoft federation, MFA policy, and supported recovery flows.
- The API has one intended token issuer/audience boundary and remains authoritative for local identity and authorization.
- The UI avoids duplicating auth state in Redux or a custom persistence mechanism; server data can use a dedicated query cache.
- PostgREST's incompatible current HMAC configuration is kept outside the authentication trust boundary.

### Trade-offs and follow-up

- The browser is a public OIDC client, so redirect handling, MSAL configuration, origin security, and XSS protections are important.
- SPA and API registrations, scope consent, redirect URIs, API CORS, environment configuration, and secret/config delivery must be completed and tested per environment.
- Session persistence across browser restarts is limited by the selected per-tab session-storage behavior; cross-tab behavior relies on the Entra browser session and must be tested on supported mobile browsers.
- Explicit account linking and safe `ADMIN`/`USER` role assignment need product and operational decisions; matching email alone is insufficient.
- Offline access to private data is intentionally unsupported. The PWA may cache only public app-shell assets.
- A BFF or Entra-compatible PostgREST integration would require a new ADR or an amendment after security review.

## Implementation implications

1. Issue #2 defines the tenant, SPA/API registrations and scope, provider setup, local identity/linking behavior, enrollment, and server-owned default role, including the missing/disabled-user policy and atomic/idempotent provisioning if enabled.
2. Issue #1 implements secure-by-default NestJS access-token validation and local-user/role authorization; health checks remain public. Tests cover invalid/missing/expired/wrong-audience tokens, claim requirements, key rotation, and access denial.
3. Issue #3 implements MSAL React sign-in, redirect return, sign-out, expiry handling, provider UI, and private-data cache exclusions; use MSAL for auth state, TanStack Query for API state when needed, and avoid Redux solely for authentication.
4. Issue #4 verifies configured tenant flows and documents environment settings, recovery/support, deployment safeguards, and which tenant-dependent checks were or were not run.
5. Issue #8 configures environment-specific authority/issuer, audience, required scope, origins/CORS, redirect settings, and API URL. The API must refuse production startup with missing or malformed auth configuration while keeping health checks available.
6. Until a separate PostgREST security design is approved, keep its HMAC secret independent, ensure `web_anon`/`authenticator` have no table grants, and keep the PWA from calling it.
7. Before production, verify issuer/audience/scope claims with real tenant-issued access tokens, mobile installed-PWA redirects, per-tab and cross-tab behavior, CORS, and the API's JWKS rotation handling. Do not include real tokens or credentials in logs, test fixtures, or documentation.

## Review checklist

- [ ] Confirm the SPA + MSAL architecture and `sessionStorage` starting policy.
- [ ] Confirm separate SPA and API registrations with a delegated API scope and consent.
- [ ] Confirm NestJS-only access to application data; PostgREST remains outside the auth boundary.
- [ ] Confirm phone collection is only tied to an Entra MFA/recovery challenge, not phone-first login.
- [ ] Confirm local enrollment, explicit account linking, and `ADMIN`/`USER` role governance before enabling enrollment.
- [ ] Confirm the local deterministic test-identity approach cannot be enabled in production.
