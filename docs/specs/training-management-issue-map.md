# Training management backlog map

**Status:** Planning only; no implementation is authorized by this document.
The GitHub issues linked from this document are planning work items; they must follow the approved scope in `product-overview.md` and the detailed requirements. The proposed data model is conceptual; the Prisma schema remains provisional. Milestones group the backlog into delivery areas; update this map when milestones or issues change.

## Milestones

| Milestone | Focus |
| --- | --- |
| Authentication with Microsoft Entra External ID | Sign-in, token validation, local identity, roles, account lifecycle, auth config/hardening, verification |
| Domain model & product decisions | Policy and conceptual data-model decisions resolved before schema/implementation |
| Core training workflows | Groups/memberships, invitation onboarding, schedules/publication, reservations, absences, individual programs/sessions |
| Packages & finance | Package offers, purchase snapshots, allocation/consumption, finance views |
| Platform, notifications & deployment | Notification outbox/email, runtime config/branding, migration/deployment |
| UI, verification & launch | Mobile-first admin/user UI and end-to-end verification |

## GitHub issue breakdown

### Authentication with Microsoft Entra External ID

- [#10 Decide authentication architecture, token storage, and PostgREST boundary](https://github.com/MIBuczek/training-tracker/issues/10) — SPA/MSAL, token boundary, PostgREST excluded.
- [#2 Define Entra tenant setup and local identity contract](https://github.com/MIBuczek/training-tracker/issues/2) — registrations, scope, issuer/subject mapping, enrollment, migrations.
- [#1 Protect NestJS API with Entra JWT validation](https://github.com/MIBuczek/training-tracker/issues/1) — secure-by-default guard, access-token validation, current-user.
- [#3 Build mobile-first sign-in and session UX](https://github.com/MIBuczek/training-tracker/issues/3) — MSAL sign-in/session, states, no private caching.
- [#9 Define safe local auth development and deterministic test identities](https://github.com/MIBuczek/training-tracker/issues/9) — test JWKS/mocks, fail-closed.
- [#28 Implement account lifecycle and operator recovery](https://github.com/MIBuczek/training-tracker/issues/28) — state enforcement, suspend/deactivate, last-admin, recovery command + audit.
- [#5 Define safe ADMIN and USER role assignment and administration](https://github.com/MIBuczek/training-tracker/issues/5) — immutable role at creation, bootstrap/recovery.
- [#6 Define resource-level authorization for training data](https://github.com/MIBuczek/training-tracker/issues/6) — permission matrix beyond the access baseline.
- [#7 Harden authentication against abuse and document privacy operations](https://github.com/MIBuczek/training-tracker/issues/7) — rate limiting, CSP, security logging, recovery/deletion.
- [#8 Configure Azure auth settings, API CORS, and web API URL](https://github.com/MIBuczek/training-tracker/issues/8) — Bicep settings, CORS, web API base URL.
- [#4 Verify auth integration and rollout safeguards](https://github.com/MIBuczek/training-tracker/issues/4) — tenant smoke tests, docs, CI independence.

### Domain model & product decisions

- [#16 Approve training domain model and product policy decisions](https://github.com/MIBuczek/training-tracker/issues/16) — decision record.
- [#23 Define group, membership, and schedule data model](https://github.com/MIBuczek/training-tracker/issues/23) — capacity 3–8, membership lifecycle, `Europe/Warsaw`, Polish holidays, recurrence, dated sessions.
- [#24 Define user, profile, and identity data model](https://github.com/MIBuczek/training-tracker/issues/24) — account/profile/identity, preferences, consent-limited notes.
- [#19 Define user profile fields and sensitive-data lifecycle](https://github.com/MIBuczek/training-tracker/issues/19) — fields/preferences, consent, retention deferral.
- [#12 Decide vacation policy before scoping vacation features](https://github.com/MIBuczek/training-tracker/issues/12) — vacation requests out of scope; admin closures remain.
- [#21 Validate package-only finance and approve dated scenarios](https://github.com/MIBuczek/training-tracker/issues/21) — deterministic package-finance scenarios.
- [#33 Define data retention and anonymization policy](https://github.com/MIBuczek/training-tracker/issues/33) — retention durations, anonymization, tracked follow-up.
- [#11 Define user, profile, group and membership data model (closed)](https://github.com/MIBuczek/training-tracker/issues/11) — superseded by #23 + #24.

### Core training workflows

- [#20 Implement groups and membership lifecycle](https://github.com/MIBuczek/training-tracker/issues/20) — admin-assigned memberships, pause/stop status/withdrawal, group visibility, per-pause reservation choice, capacity safeguards.
- [#26 Implement invitation-based user onboarding](https://github.com/MIBuczek/training-tracker/issues/26) — pending user creation, email delivery, manual WhatsApp sharing, seven-day token lifecycle, exact verified-email acceptance.
- [#13 Implement recurring schedules and explicit monthly publication](https://github.com/MIBuczek/training-tracker/issues/13) — future-session updates, admin publication, holiday skips, closures, cancellation notifications.
- [#22 Implement automatic reservations and package allocation](https://github.com/MIBuczek/training-tracker/issues/22) — automatic group reservations, admin package allocation, uncovered-session alert, no user booking/waitlist.
- [#17 Implement absence reporting and package restoration rules](https://github.com/MIBuczek/training-tracker/issues/17) — user-managed absence reports, private absence status, inclusive 16-hour cutoff, package restoration.
- [#29 Implement individual training programs and individually scheduled sessions](https://github.com/MIBuczek/training-tracker/issues/29) — admin-managed programs, individually scheduled sessions, same package/cancellation rules.

### Packages & finance

- [#14 Align payment records and finance views with package purchase confirmation](https://github.com/MIBuczek/training-tracker/issues/14) — full-payment confirmation stored on purchase; no separate payment ledger or methods.
- [#25 Add training packages with discounted pricing and user-profile tracking](https://github.com/MIBuczek/training-tracker/issues/25) — offer snapshots, admin allocation, six-month expiry, scope, restoration/consumption, no refund/transfer/extension.

### Platform, notifications & deployment

- [#30 Implement notification outbox and email delivery pipeline](https://github.com/MIBuczek/training-tracker/issues/30) — transactional outbox, Azure Storage Queue, ACS Email, retries/dead-letter, admin alerts/templates.
- [#31 Implement public runtime configuration and branding](https://github.com/MIBuczek/training-tracker/issues/31) — public runtime JSON (branding + SPA Entra settings), server-side validation config, no secrets in bundle.
- [#32 Establish database migration and deployment pipeline](https://github.com/MIBuczek/training-tracker/issues/32) — versioned migrations, `migrate deploy`, CI validation, least-privilege DB role, deployment sequencing.

### UI, verification & launch

- [#18 Build mobile-first administrator and user training workflows](https://github.com/MIBuczek/training-tracker/issues/18) — group/calendar views, automatic reservations, absence reporting, package/profile display, localization/theme.
- [#15 Verify persisted multi-user workflows and cross-feature regressions](https://github.com/MIBuczek/training-tracker/issues/15) — verify approved behavior after implementation exists; no implementation is authorized here.

## Sequencing and boundaries

- Resolve Domain model & product decisions (#16, #23, #24, #19, #12, #21, #33) before schema or migration approval; #11 is closed and superseded by #24 + #23.
- The authentication architecture decision #10 precedes auth implementation (#2, #1, #3, #9, #28, #5, #6, #7, #8), with verification in #4.
- Platform prerequisites (#30 notifications, #31 runtime config, #32 migration/deployment) support Core training workflows (#20, #26, #13, #22, #17, #29) and Packages & finance (#14, #25).
- Package work: #25 coordinates with #14 and #18; purchase confirmation, allocation, consumption, and correction are distinct events; do not reintroduce monthly balances, debt, payment methods, or a separate payment ledger.
- #29 individual programs/sessions follow the same package and 16-hour cancellation rules as group sessions; coordinate with #22 and #25.
- #18 UI must not present mocks as persisted behavior and is not an authorization boundary.
- #15 verifies end-to-end behavior only after implementation is separately authorized and the relevant features exist.
- Deferred items: exact legal retention durations (#33 tracks) and the tenant/deployment secret contract; do not invent them.
