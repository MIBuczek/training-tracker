# Training Tracker — Product Overview

**Status:** Working reference document; scope and rules below do not by themselves authorize implementation.

**Last updated:** 2026-12-28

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

- **Confirmed:** each account has exactly one role, `ADMIN` or `USER`; admins manage users and roles.
- **Confirmed:** admin-created invitations create pending users, who activate after their first successful Entra sign-in with the exact verified invitation email. Invitations expire after seven days; resend revokes the previous link. Email is sent automatically; WhatsApp uses manually shared links.
- **Confirmed:** admins alone suspend/reactivate accounts. Recovery directs users to an administrator. Deactivation retains history, releases group capacity, and anonymizes identifiers under an approved retention policy; exact legal retention periods remain open. No user data-export feature is required.
- **Account lifecycle:** `PENDING_INVITATION` becomes `ACTIVE` after first successful sign-in with the exact Entra-verified invitation email. An administrator may transition an active account to `SUSPENDED` and reactivate a suspended account. Deactivation (`DEACTIVATED`) disables protected access, retains linked history, and releases group capacity; reactivation from deactivation is not defined. Invitations do not assign group membership; an administrator assigns membership separately.
- **Selected in ADR 0010:** Entra External ID brokers Google and Microsoft sign-in. The UI presents these options; a phone field is needed only if required by a configured challenge/recovery flow. Phone/SMS is not a separate phone-first sign-in method. MFA method availability depends on tenant configuration and must be verified before deployment.
- The API must validate access tokens (issuer, audience, signature/JWKS, expiry, and required claims), not ID tokens. Local roles come from the database/API, never from browser-controlled values.
- External identities are mapped using stable `(issuer, subject)` values. Accounts must not be automatically linked based only on email; another provider is linked only through an explicit authenticated flow.
- **Confirmed:** first-admin bootstrap uses a deployment-configured email allowlist, disabled after successful bootstrap, with operator-led recovery. Branding comes from non-secret public runtime JSON; any remaining tenant/deployment secret contract is open.
- Production authentication configuration must fail closed if issuer, audience, or scope is missing or invalid; the public health check may remain available. `401` means a missing/invalid session; `403` means an authenticated user lacks permission.
- Do not store tokens or private API responses in the service worker, precache, or offline storage. Sign-out/offline behavior must not expose private data from cache.

See [ADR 0010](adr/0010-authentication-architecture.md) and the Authentication milestone issues for details.

## 4. Main functionality

### Accounts and invitations

An administrator creates a pending account, assigns its single role, and sends an invitation. Email is delivered automatically; WhatsApp is manual link sharing, not an integration. Invitations expire after seven days; resending revokes the prior link. Acceptance requires the exact Entra-verified invitation email and activates the existing pending account. Admins can view invitation delivery status.

### Groups and calendar

- Administrators manage groups and schedules.
- Admins assign users to groups; a user may belong to multiple groups. Pause retains capacity, stop releases it, and resuming/rejoining requires admin approval. A user may request pause/stop; admin action applies it. On pause, admin decides whether existing reservations remain; stopping cancels future reservations and restores package reservations.
- Each group has one explicit active-member capacity from 3–8, no guests, and no over-capacity exception. Capacity reduction below active membership is blocked. Groups are archived to retain history; deactivation releases capacity, while suspension retains it.
- A recurring schedule is a rule/template, not a calendar event. It generates dated sessions shown on the calendar.
- Use `Europe/Warsaw` local civil time through daylight-saving changes. Admin-maintained Polish national holidays automatically skip sessions; there are no training locations.
- Recurrence changes update future sessions and preserve past sessions. Moving a session or future sessions for one group preserves reservations and emails affected users. Users see next-month sessions only after admin publication; no schedule versioning is used.
- Admin-managed custom closure dates cancel all group sessions on that local date. Cancellation emails go to affected users; cancellation proceeds if email fails and retries asynchronously. Cancellation delivery status is not exposed in the admin UI.
- The calendar shows one navigable month at a time, with consistent group colors.

### Reservations, absences, and attendance

- Active group members are automatically reserved for regular sessions, but an uncovered session has no reservation until an admin assigns package coverage. Users have no self-service session booking; admins schedule individual sessions for active users. Group sessions require active group membership; overlapping assignments are prevented and there is no waitlist.
- Users report absences at least 16 hours before start, inclusive at exactly 16 hours; timely absence restores the package reservation. Late cancellation and no-show consume it without an extra charge. Admin cancellations restore reservations.
- Completion consumes reservations for all booked users; admins may reverse completion with minimal history. There is no per-user attendance workflow.

### Packages and payment confirmation

- Package offers show session count, list price, percentage discount, final price, eligibility, and expiry terms; prices are PLN and discounts round to whole złoty. Users can view active offers.
- Purchases are arranged outside the app; admins assign the package and confirm full payment. Store the offer/price/scope snapshot, payment confirmation time, and confirming admin on the purchase. No payment methods or provider integration, separate payment ledger, monthly balance/debt, partial payments, transfers, or in-app refunds at launch.
- Packages last six calendar months from confirmed payment through end of that anniversary date in `Europe/Warsaw`. Session must start by expiry; expiry continues during pause, suspension, or deactivation. No extensions; expiry notices are in-app only.
- Offers define eligible session scope. Admins assign package sessions to upcoming classes; the soonest-expiring eligible package is used. Uncovered upcoming classes raise an in-app admin alert. Completion consumes assigned reservations for all booked users; timely absences/admin cancellations restore them; late cancellation/no-show consumes them without a second charge. Admin reversal retains minimal correction history.

### Profile, preferences, and individual plans

- Users edit display name, optional phone, account-level theme, and language; admins manage email/roles. Polish is default with English available; theme options are System/Light/Dark with System default.
- Onboarding may collect optional free-text prior-training history. Admins create structured exercise/goal programs and record completion status/date. Individual sessions are admin-scheduled for active users and follow the same package and cancellation rules.
- Optional injury/constraint notes require explicit user consent; only admins may read/edit them, and notes are removed when consent is withdrawn. Avoid unnecessary medical details; exact legal retention periods are deferred.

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

- Exact legal retention periods and any remaining tenant/deployment secret contract await review; do not invent them.
- Detailed resource-level permissions, runtime configuration validation, and implementation details remain to be specified.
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
