---
sessionId: session-261226-170600-1w6x
---

# Requirements

> **Historical execution plan — completed and superseded.** The maintained product reference is [`docs/product-overview.md`](../../docs/product-overview.md); consult its linked specifications for current decisions and open items.

### Goal

Reconcile the maintained Training Tracker product documentation and related planning issues with the decisions collected in the blocker-by-blocker scope review. Keep this documentation-only; do not implement application behavior or database changes.

### Confirmed decisions to record

- **Accounts and auth:** one role per account (`ADMIN` or `USER`); admins manage users and roles. The first admin is identified by a deployment-configured email allowlist, disabled after successful bootstrap, with operator-led recovery. Branding comes from non-secret public runtime JSON. Invitations create pending users, are emailed automatically, expire after seven days, and resending revokes the previous link; WhatsApp is manual link sharing. Accept only the exact Entra-verified invitation email; link another provider only through an explicit authenticated flow. No SMS MFA at launch.
- **Profiles and privacy:** users edit display name, optional phone, theme, and language; admins manage email/roles and are the only readers/editors of optional injury/constraint notes. Notes require explicit user consent and are removed when consent is withdrawn. Keep exact retention periods deferred for legal/privacy review. Account deletion means deactivation with history retained and identifiers anonymized under an approved retention policy; deactivation releases group capacity. No user data-export feature is required.
- **Groups and time:** admins assign users to groups; users can belong to multiple groups. Groups have no guests, an explicit member capacity from 3–8, no over-capacity exception, and capacity reduction is blocked below active membership. Pausing retains the place; stopping releases it. User pause/stop requests require admin action; resume/rejoin needs admin approval. The admin decides whether existing reservations remain when a membership is paused; stopping cancels future reservations and restores package reservations. Suspension retains group membership/capacity, cancels future reservations, and reactivation resumes membership; deactivation releases capacity. Package expiry continues during pause, suspension, or deactivation. Archived groups retain history. Use `Europe/Warsaw` local civil time, admin-managed Polish holidays that automatically skip sessions, no schedule versioning, and no training locations.
- **Schedule and attendance:** users see next-month sessions only after admin publication. Recurrence changes update existing future sessions, preserve past sessions, keep existing reservations, and email affected users. Whole-day cancellation/custom closure cancels all groups on that local date, notifies affected users, and restores package reservations. Email failure does not undo cancellations and is retried. Active group members are automatically reserved; admins assign package sessions to upcoming classes. A class without package coverage is not reserved for that user and raises an in-app admin alert. No daily per-user attendance workflow.
- **Bookings and packages:** there is no user-initiated session booking at launch. Active group members are automatically reserved for regular group sessions; admins create individual and any extra session assignments. Prevent conflicting assignments to overlapping sessions; there is no waitlist. Users report absences; at least 16 hours' notice (inclusive at exactly 16 hours) restores a package session, while late cancellation and no-show consume it without a second charge. Admin-cancelled sessions restore reservations. No separate make-up credits, monthly balances, debt, payment methods, in-app refunds, package transfers, or expiry extensions. Users can view active package offers and their terms; packages are full-payment, admin-recorded, PLN-only, non-transferable purchases, with scope defined by each offer and percentage discounts rounded to whole złoty. The package purchase stores the offer/price snapshot, paid confirmation time, and confirming admin. Expiry is six calendar months from confirmed payment through end of that local anniversary date; a session must start by expiry, notices are in-app only, and the soonest-expiring eligible package is used. Admins assign package sessions to upcoming group classes; uncovered sessions alert admins. Admins may reverse completion with minimal history; completion consumes package reservations for all booked users.
- **Individual programs:** onboarding may collect optional free-text prior-training history. Admins create structured exercise/goal programs and record completion status/date; active users may receive admin-scheduled individual sessions, with the same package and cancellation rules. Vacation requests and user self-enrollment are out of scope; admin-managed custom closure dates are supported.
- **Notifications architecture:** use Azure Communication Services Email and Azure Storage Queue. NestJS writes notification intent to a PostgreSQL transactional outbox; a dispatcher enqueues work, and a queue consumer in the API process sends/retries email. Admin UI shows invitation delivery status only; cancellation status is not exposed.
- **Product quality:** support current Safari on iOS, Chrome on Android, and current Chrome/Edge/Firefox/Safari on desktop; require semantic controls, keyboard access, and readable contrast without claiming formal WCAG conformance. Launch languages are Polish (default) and English; theme options are System/Light/Dark with System default.

### Scope boundary

- Update product/specification documents and directly related GitHub issues only. Do not change application code, Prisma schema, migrations, Azure infrastructure, or provision services.
- Keep the current Prisma schema explicitly provisional. Remove or mark deferred the obsolete single-purpose `Payment`, monthly `BalanceEntry`, trainer, separate make-up, and package-extension assumptions in conceptual documentation; do not imply those features are implemented. Keep the prior decision that user data export is not required.
- Keep exact legal retention periods and any remaining tenant/deployment secret contract open rather than inventing them. Mark monthly balances, make-up entitlements, vacation requests, SMS MFA, waitlists, WhatsApp integration, and in-app refunds as out of launch scope.

# Technical Design

### Current documentation and project patterns

- `docs/product-overview.md` is the concise source of truth but still marks many newly answered identity, schedule, package, and profile decisions open.
- `docs/specs/training-management-requirements.md` still describes monthly balances, cash/BLIK transactions, make-up credits, user booking of regular sessions, and unconfirmed cancellation/package rules.
- `docs/specs/open-requirements-questions.md` is the detailed policy checklist; reconcile answers there and retain only true deferred items, especially legal retention periods.
- `docs/specs/user-and-domain-data-model.md` is explicitly conceptual but currently includes multi-role assignments, group price/make-up fields, separate payment and balance ledgers, package extensions, and per-reservation booking assumptions that no longer match the selected launch scope.
- `docs/adr/0010-authentication-architecture.md` already establishes Entra/MSAL, explicit identity linking, and server-side authorization; update only its bootstrap and role wording where needed.
- `docs/specs/training-management-issue-map.md` links the planning work. Related GitHub issues include #5, #14–#26; update only issues whose scope/acceptance criteria are contradicted by the new decisions.
- The repository architecture selected in `docs/product-overview.md` is React/Vite PWA → NestJS API → Prisma/PostgreSQL; Azure deployment is described in `infra/azure/main.bicep`. Email is a newly selected notification pipeline, not implemented infrastructure.

### Documentation changes

- Align the overview, detailed requirements, open-question checklist, model proposal, and Mermaid diagrams with the confirmed account, membership, scheduling, package-only finance, notification, individual-program, localization, and browser/accessibility scope.
- Represent a single local role per user, explicit external identities, invitation lifecycle, admin-assigned group membership, recurring rules and dated sessions, automatic member reservations, manually allocated package reservations, package purchase snapshots, completion/reversal history, and individual programs/sessions.
- Keep payment confirmation on the package purchase record; remove monthly `BalanceEntry`/debt calculation, separate payment-method ledger, make-up entitlement, and expiry-extension requirements from launch scope, while preserving historical context only as clearly deferred.
- Add the selected notification architecture to the product overview: NestJS transactional outbox → Azure Storage Queue → API-process consumer → Azure Communication Services Email. State that invitations expose delivery status, while cancellation email retries do not expose a status UI.
- Update the ADR only where bootstrap and role terminology needs alignment; do not alter its established Entra token/session/PostgREST decisions.
- Update related existing GitHub issues and the issue map where acceptance criteria conflict; do not create implementation changes or new issues unless a direct scope gap requires one.

### Architecture Diagram

The documentation will distinguish the existing app/data path from the selected, not-yet-implemented notification pipeline.

```mermaid
graph LR
  PWA[React PWA] -->|OIDC sign-in redirect| Entra[Entra External ID]
  PWA -->|HTTPS access token| API[NestJS API]
  API -->|domain and outbox transaction| Prisma[Prisma]
  Prisma --> DB[(PostgreSQL)]
  DB --> Dispatcher[API process dispatcher]
  Dispatcher --> Queue[Azure Storage Queue]
  Queue --> Worker[API process email worker]
  Worker --> Email[Azure Communication Services Email]
  Email --> User[User]
```

The outbox and queue make notification delivery retryable without making session changes depend on email success. The diagram describes a selected design, not deployed resources.

# Validation

### Acceptance checks

- The overview, requirements, questions, model proposal, ADR references, issue map, and affected GitHub issues agree on the latest decisions; no stale monthly-balance, trainer, cash/BLIK, make-up, or user-booking assumptions are presented as launch scope.
- All retained open items are explicitly labeled, especially exact legal retention periods, any remaining auth/config secret contract, and implementation details not decided in this discussion.
- Diagrams show the selected app/auth/data boundary and the notification outbox/queue/email path; Mermaid labels and document links are valid.
- Documentation remains English and says that the Prisma schema, app behavior, and Azure resources are not being implemented by this documentation task.
- Run Prettier checks for changed Markdown and `git diff --check`; do not run app tests, database generation/migrations, or infrastructure deployment.

# Delivery Steps

### ✓ Step 1: Reconcile the decision checklist and detailed requirements

The approved launch policies replace stale open questions and conflicting monthly-billing, make-up, and booking assumptions.

- Update `docs/specs/open-requirements-questions.md` with the confirmed account/identity, group membership/capacity, Europe/Warsaw/holiday, schedule/cancellation, package-only finance, individual-program, notification, localization, and out-of-scope decisions.
- Update `docs/specs/training-management-requirements.md` to specify admin-assigned membership, auto-reserved group classes, admin package allocation, package/cancellation/no-show rules, no monthly balances or separate make-up credits, and individually scheduled sessions.
- Preserve exact legal retention periods and any remaining tenant/config details as deferred; clearly distinguish policy decisions from implementation status.

### ✓ Step 2: Align the product overview, model proposal, and ADR

The primary product reference and conceptual model describe one consistent launch scope and selected architecture.

- Update `docs/product-overview.md` and `docs/specs/user-and-domain-data-model.md` with single-role accounts, invitations, membership lifecycle, group/session rules, package purchase/allocations, individual exercise programs, sensitive-note limits, and notification handling.
- Update model entities and Mermaid diagrams to remove incompatible launch assumptions such as multi-role assignments, monthly balance ledgers, separate payment methods, make-up entitlements, package extensions, and regular user booking.
- Add a focused notification flow diagram for PostgreSQL transactional outbox → Azure Storage Queue → API-process consumer → Azure Communication Services Email.
- Update `docs/adr/0010-authentication-architecture.md` only for confirmed role/bootstrap wording; preserve Entra/MSAL/session and PostgREST security decisions.

### ✓ Step 3: Synchronize planning issues and validate documentation

The issue map and affected GitHub issues point to the aligned decisions without authorizing runtime implementation.

- Update `docs/specs/training-management-issue-map.md` and relevant existing issues (including #5, #14–#26 where applicable) to replace stale scope and retain clear design-versus-implementation boundaries.
- Run Prettier checks for changed Markdown and `git diff --check`; verify links, Mermaid diagrams, and status labels.
- Confirm no app code, Prisma schema, migrations, Azure infrastructure, or services were changed; record legal retention periods and other deferred decisions explicitly.
