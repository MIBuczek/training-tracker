# Training Tracker — Product Overview

**Status:** Working reference document; scope and rules below do not by themselves authorize implementation.

**Last updated:** 2026-12-29

**Status labels:** **Implemented** describes the repository state, **Selected** describes the chosen technical or product direction, **Proposed** requires approval, and **Open** requires a product-owner decision.

## 1. Purpose and audience

Training Tracker is intended to be a mobile-first PWA for organizing groups, schedules, calendars, absences, prepaid training packages, and individual training programs. Users should be able to add the app to their phone's home screen; it should also work on desktop.

The only product roles are administrators (`ADMIN`) and users/participants (`USER`). Administrators manage groups and schedules; a user may belong to multiple groups and may have an individual exercise/goal program, individually scheduled sessions, or both.

## 2. Product and technology status

### Implemented in the repository

- Nx monorepo, TypeScript, Yarn Classic; Node.js `24.x` is required.
- Frontend: React 19 + Vite 7 in `apps/web`, Tailwind CSS v4, shadcn/ui as a component foundation, and i18next/react-i18next (Polish default, English available).
- PWA configuration with a manifest, icon, service worker, and app-shell/static-asset caching.
- Vitest for web unit tests, Jest for API unit tests, Cypress for web E2E; ESLint, Prettier, and GitHub Actions CI.
- NestJS 11 API in `apps/api`, Prisma 6, and PostgreSQL as the configured schema provider.
- Docker Compose with Nginx, the frontend, API, and PostgreSQL; Azure Bicep describes Static Web Apps, App Service, private PostgreSQL Flexible Server, and PostgREST.

### Selected or proposed — application integration not yet implemented

- Microsoft Entra External ID as the Google/Microsoft sign-in broker; the web SPA uses MSAL, and NestJS validates API access tokens. SMS MFA is not in launch scope.
- NestJS is the only client-facing data boundary. Prisma connects the API to PostgreSQL; the backend-to-database connection in Azure is intended to be private. The PWA and API are available to users over HTTPS.
- Direct PWA access to PostgREST is excluded from the authentication design. The current PostgREST HMAC secret is not interchangeable with Entra token validation via JWKS; do not expose data through PostgREST without a separate decision and permissions review.
- MSAL manages the session and tokens; the initial cache proposal is `sessionStorage`. TanStack Query is recommended for API data, while local UI state can remain in React. Redux is not needed solely for authentication.

### This does not mean the features are implemented

Sign-in, product roles, invitations, groups, schedules, reservations, packages, and payment-confirmation workflows are not currently implemented as working business processes. The current Prisma model is a starter, not an approved domain model; there are no production migrations or deployed application database. Azure Bicep and Compose are configurations, not evidence that services have been deployed. Mockups/mock views are not a backend or a source of truth.

## 3. Roles, accounts, and sign-in

### Product direction

- **Confirmed:** each account has exactly one role, `ADMIN` or `USER`, assigned when the account is created. An administrator may invite either role; ordinary role changes are not allowed. The one-time administrator-recovery command is the sole post-creation role-change exception.
- **Confirmed:** admin-created invitations create pending users, who activate after their first successful Entra sign-in with the exact verified invitation email. Invitations expire after seven days; resend revokes the previous link. Email is sent automatically; WhatsApp uses manually shared links.
- **Confirmed:** only admins may suspend, reactivate, or deactivate accounts; users cannot deactivate themselves and contact an administrator for access recovery. If all admins lose access, an operator with a dedicated Azure RBAC assignment may run a one-time command targeting a verified Entra `(issuer, subject)`. It may create an `ADMIN` account if no local identity exists or reactivate/promote a matching suspended/deactivated account; this is the only post-creation role-change exception. The command records operator, target identity, before/after status and role, timestamp, outcome, and required incident reference. The exact runbook remains to be specified. Deactivation immediately disables protected access, releases group capacity, and retains linked history; identifiers are anonymized only after the retention period elapses (duration pending legal approval, tracked as a follow-up and not a launch gate), so a deactivated account can be reactivated only before anonymization. No user data-export feature is required.
- **Account lifecycle:** `PENDING_INVITATION` becomes `ACTIVE` after first successful sign-in with the exact Entra-verified invitation email. An administrator may transition an active account to `SUSPENDED` and reactivate a suspended account. Deactivation (`DEACTIVATED`) disables protected access, retains linked history, and releases group capacity. An administrator may reactivate a deactivated account after identity verification, but only before its identifiers are anonymized; former group memberships are not restored automatically and must be reassigned subject to capacity. Invitations do not assign group membership; an administrator assigns membership separately.
- **Confirmed access baseline:** admins have application-wide user/group management access, and the system must retain at least one active admin. Users see their own records and only their current membership status; stopped-membership history is not shown. Active and paused group members can see that group’s published sessions, member display names, and participant names, but not another person’s absence/reservation status, email, or phone. Stopped membership ends group-content access. Users see their own package offer/price snapshot, payment confirmation, expiry, eligibility, and session usage, plus their own admin-recorded program progress.
- **Selected in ADR 0010:** Entra External ID brokers Google and Microsoft sign-in. The UI presents these options; a phone field is needed only if required by a configured challenge/recovery flow. Phone/SMS is not a separate phone-first sign-in method. MFA method availability depends on tenant configuration and must be verified before deployment.
- The API must validate access tokens (issuer, audience, signature/JWKS, expiry, and required claims), not ID tokens. Local roles come from the database/API, never from browser-controlled values.
- External identities are mapped using stable `(issuer, subject)` values. Accounts must not be automatically linked based only on email; another provider is linked only through an explicit authenticated flow.
- **Confirmed:** first-admin bootstrap uses a deployment-configured email allowlist, disabled after successful bootstrap, with one-time operator-command recovery. Branding comes from non-secret public runtime JSON.
- The PWA receives non-secret Entra authority, client ID, API audience, and scope through public runtime JSON. API token-validation settings are supplied through server deployment configuration; secrets remain in a secret store. Production authentication configuration must fail closed if issuer, audience, or scope is missing or invalid; the public health check may remain available. `401` means a missing/invalid session; `403` means an authenticated user lacks permission.
- Do not store tokens or private API responses in the service worker, precache, or offline storage. Sign-out/offline behavior must not expose private data from cache.

See [ADR 0010](adr/0010-authentication-architecture.md) and the Authentication milestone issues for details.

## 4. Main functionality

### Accounts and invitations

An administrator creates a pending account, assigns its single immutable role (`ADMIN` or `USER`), and sends an invitation. Email is delivered automatically; WhatsApp is manual link sharing, not an integration. Invitations expire after seven days; resending revokes the prior link. Acceptance requires the exact Entra-verified invitation email and activates the existing pending account. Invitations do not assign group membership. Admins can view invitation delivery status.

### Groups and calendar

- Administrators manage groups and schedules.
- Admins assign users to groups; a user may belong to multiple groups. Membership status is `ACTIVE`, `PAUSED`, `SUSPENDED`, or `STOPPED`. A pause (user-requested, admin-approved) retains capacity and read-only access to that group’s published calendar and member display names; for each pause the admin must choose whether existing future reservations remain or are cancelled. An admin-imposed membership suspension also retains capacity but removes group-content access and cancels future reservations, restoring package reservations. Stopping releases capacity, ends group-content access, cancels future reservations, and restores package reservations. Membership suspension is distinct from an account `SUSPENDED` state, which disables sign-in across the account. Users may request pause/stop, see pending/approved/declined status, and withdraw a pending request; resuming/rejoining requires admin approval.
- Each group has one explicit active-member capacity from 3–8, no guests, and no over-capacity exception. Capacity reduction below active membership is blocked. Groups are archived to retain history; account deactivation releases capacity, while account suspension retains it.
- A recurring schedule is a rule/template, not a calendar event. It generates dated sessions shown on the calendar.
- Use `Europe/Warsaw` local civil time through daylight-saving changes. Admin-maintained Polish national holidays automatically skip sessions; there are no training locations.
- Recurrence changes update future sessions and preserve past sessions. Moving a session or future sessions for one group preserves reservations and emails affected users. Users see next-month sessions only after admin publication; no schedule versioning is used.
- Admin-managed custom closure dates cancel all group sessions on that local date. Cancellation emails go to affected users; cancellation proceeds if email fails and retries asynchronously. Exhausted retries go to a dead-letter queue and create an in-app admin alert with a minimal failure summary and retry action. Invitation delivery status is visible in the admin UI; cancellation delivery status is not.
- The calendar shows one navigable month at a time, with consistent group colors.

### Reservations, absences, and attendance

- Active group members are automatically reserved for regular sessions, but an uncovered session has no reservation until an admin assigns package coverage. Users have no self-service session booking; admins schedule individual sessions for active users. Group sessions require active group membership; overlapping assignments are prevented and there is no waitlist.
- Users may report, correct, or withdraw their own absence before session start, but cannot change the underlying session assignment. Members can see participant names but not other users’ absence/reservation status. At least 16 hours' notice, inclusive at exactly 16 hours, restores the package reservation; late cancellation and no-show consume it without an extra charge. Admin cancellations restore reservations.
- Completion consumes reservations for all booked users; admins may reverse completion with minimal history. There is no per-user attendance workflow.

### Packages and payment confirmation

- Package offers show session count, list price, percentage discount, final price, eligibility, and expiry terms; prices are PLN and discounts round to whole złoty. Users can view active offers.
- Purchases are arranged outside the app; admins assign the package and confirm full payment. Store the offer/price/scope snapshot, payment confirmation time, and confirming admin on the purchase. No payment methods or provider integration, separate payment ledger, monthly balance/debt, partial payments, transfers, or in-app refunds at launch.
- Packages last six calendar months from confirmed payment through end of that anniversary date in `Europe/Warsaw`. Session must start by expiry; expiry continues during pause, suspension, or deactivation. No extensions; expiry notices are in-app only.
- Offers define eligible session scope. Admins assign package sessions to upcoming classes; the soonest-expiring eligible package is used. Uncovered upcoming classes raise an in-app admin alert. Completion consumes assigned reservations for all booked users; timely absences/admin cancellations restore them; late cancellation/no-show consumes them without a second charge. Admin reversal retains minimal correction history.

### Profile, preferences, and individual plans

- Users edit display name, optional phone, account-level theme, and language; admins manage email and assign the immutable role at account creation. Users cannot deactivate their own account; only admins can deactivate/reactivate accounts. Polish is default with English available; theme options are System/Light/Dark with System default.
- Admins may record optional free-text prior-training history (for example during onboarding); users may view their own history but cannot edit it. Admins create structured exercise/goal programs and record completion status/date. Individual sessions are admin-scheduled for active users and follow the same package and cancellation rules.
- Optional injury/constraint notes require explicit user consent; only admins may read/edit them, and notes are removed when consent is withdrawn. A user submits a withdrawal request for admin review and can see whether it is pending, approved, or declined. Avoid unnecessary medical details; exact legal retention periods are deferred.

## 5. Domain model — proposal, not an implemented schema

The diagram below is a conceptual model for further specification. It does not describe the current `schema.prisma` or existing tables; the Prisma schema remains provisional.

- `User` — local account, exactly one role (`ADMIN` or `USER`), contact details, preferences, and lifecycle status; `ExternalIdentity` maps stable `(issuer, subject)` values.
- `Invitation` — pending local user, exact recipient email, single-use token lifecycle, expiry, acceptance, and delivery status.
- `Group`, `GroupMembership`, `GroupScheduleRule`, `SchedulePublication`, `TrainingSession` — admin-managed group, capacity/membership history, recurrence, publication, and dated sessions.
- `Reservation` and `Absence` — automatic group reservations or admin assignments and user-reported absences; no separate make-up entitlement or per-user attendance record.
- `IndividualTrainingProgram` and `IndividualSession` — structured admin-managed exercise/goal programs and separately scheduled sessions.
- `TrainingPackageOffer`, `PackagePurchase`, `PackageReservation` — offer terms, payment-confirmed purchase snapshot, package allocation/consumption/restoration, and minimal correction history. Monthly `BalanceEntry`, separate `Payment`, and expiry extension are not launch entities.
- `NotificationOutbox` — durable notification intent committed with a domain change before queue dispatch and email delivery.

```mermaid
erDiagram
  USER ||--o{ EXTERNAL_IDENTITY : maps_to
  USER ||--o{ INVITATION : receives
  USER ||--o{ GROUP_MEMBERSHIP : joins
  GROUP ||--o{ GROUP_MEMBERSHIP : includes
  GROUP ||--o{ GROUP_SCHEDULE_RULE : defines
  GROUP ||--o{ SCHEDULE_PUBLICATION : publishes
  SCHEDULE_PUBLICATION ||--o{ TRAINING_SESSION : contains
  GROUP_SCHEDULE_RULE o|--o{ TRAINING_SESSION : generates
  USER ||--o{ RESERVATION : assigned
  TRAINING_SESSION ||--o{ RESERVATION : includes
  USER ||--o{ ABSENCE : reports
  TRAINING_SESSION ||--o{ ABSENCE : concerns
  USER ||--o{ INDIVIDUAL_TRAINING_PROGRAM : follows
  USER ||--o{ INDIVIDUAL_SESSION : assigned
  USER ||--o{ PACKAGE_PURCHASE : owns
  TRAINING_PACKAGE_OFFER ||--o{ PACKAGE_PURCHASE : snapshots
  PACKAGE_PURCHASE ||--o{ PACKAGE_RESERVATION : funds
  RESERVATION ||--o| PACKAGE_RESERVATION : reserves
```

### Dates and time zones

- **Confirmed:** use `Europe/Warsaw` local civil time for schedules, calendar, cutoffs, and package expiry, preserving local clock time through daylight-saving changes. Admins maintain Polish national holidays; matching sessions are skipped automatically.
- A recurring rule stores a local weekday and time, duration, and effective date range. A concrete session stores its fixed start/end instants (for example, in UTC) and is displayed in the business timezone.
- Define and test 16-hour boundaries, end-of-day expiry, and DST transitions explicitly; do not use the server's local timezone as an implicit default.

## 6. Workflow diagrams

```mermaid
flowchart TD
  Admin[ADMIN] -->|creates account and invitation| API[NestJS API]
  API -->|stores pending account/invitation| DB[(PostgreSQL)]
  API -->|emails invitation; admin may share link| Invitee[Invited person]
  Invitee -->|Google or Microsoft| Entra[Entra External ID]
  Entra -->|access token| PWA[React PWA]
  PWA -->|token with request| API
  API -->|validates identity and account status| DB
  API -->|exact verified-email acceptance activates same user| DB
  Participant[USER] -->|views calendar and reports absence| PWA
  Administrator[ADMIN] -->|manages users, groups, schedules, packages| PWA
  PWA -->|all protected operations| API
  API -->|checks permissions and saves changes| DB
```

```mermaid
graph LR
  Browser[Mobile-first React PWA]
  Identity[Microsoft Entra External ID]
  Api[NestJS API]
  Prisma[Prisma data access]
  Database[(Azure PostgreSQL Flexible Server)]
  PostgREST[PostgREST — outside the trusted application path]
  Browser -->|HTTPS; MSAL access token| Api
  Browser -->|OIDC sign-in redirect| Identity
  Identity -->|tokens| Browser
  Api --> Prisma
  Prisma -->|private network in Azure| Database
  PostgREST -.->|no application data grants; HMAC not Entra JWKS| Database
```

```mermaid
graph LR
  API[NestJS API] -->|domain change + intent in one transaction| DB[(PostgreSQL transactional outbox)]
  DB --> Dispatcher[API process dispatcher]
  Dispatcher --> Queue[Azure Storage Queue]
  Queue --> Worker[API process queue consumer]
  Worker --> Email[Azure Communication Services Email]
  Email --> User[User]
```

The notification pipeline is selected but not implemented or deployed. Durable notification intent and retries do not make schedule changes depend on email delivery.

These diagrams show the target/selected flow, not implemented authentication or features. The PWA must not call PostgREST.

## 7. Notification delivery design

```mermaid
graph LR
  API[NestJS API] -->|domain change + intent in one transaction| DB[(PostgreSQL transactional outbox)]
  DB --> Dispatcher[API process dispatcher]
  Dispatcher --> Queue[Azure Storage Queue]
  Queue --> Worker[API process queue consumer]
  Worker --> Email[Azure Communication Services Email]
  Email --> User[User]
```

This is a selected design, not implemented or deployed infrastructure. Notification retries do not undo schedule changes. Admins see invitation delivery status only; cancellation delivery status is not shown.

## 8. Open decisions before implementation

- Exact legal retention periods await review; do not invent them. Approval is tracked as a follow-up, not a production-launch gate; use data minimization and documented interim handling. Exact deployment variable names and secret-store wiring remain implementation details.
- Fine-grained resource/action authorization beyond the confirmed user-facing baseline remains open. The operator recovery runbook remains to be specified, including execution safeguards; its authority, permitted state changes, and audit fields are decided.
- Email delivery uses a dead-letter queue and admin alert after automatic retries are exhausted. Administrators manage email templates; invitation delivery status is visible in the app, while cancellation delivery status is not.
- No vacation requests, SMS MFA, waitlists, WhatsApp integration, in-app refunds, monthly balances, separate make-up entitlements, training locations, or user-initiated booking are in launch scope.

The detailed decision record is in the [requirements questions](specs/open-requirements-questions.md). Domain details are in the [data model](specs/user-and-domain-data-model.md); UX and product rules are in the [training-management requirements](specs/training-management-requirements.md).

## 9. Maintaining this reference

This file is the primary concise product overview; it does not replace detailed ADRs/specifications or approval decisions. Each new decision or scope change should update this page, the relevant detailed document/ADR, and the related GitHub issue. Distinguish the confirmed product scope from selected architecture and repository implementation status. Before implementation, confirm that unresolved items affecting data, money, access, or history have been approved.

## Companion documents

- [Training-management requirements](specs/training-management-requirements.md)
- [Proposed user and domain data model](specs/user-and-domain-data-model.md)
- [Open product questions](specs/open-requirements-questions.md)
- [ADR 0010 — Authentication architecture](adr/0010-authentication-architecture.md)
- [Training-management issue map](specs/training-management-issue-map.md)
