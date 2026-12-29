# Training management product requirements

**Status:** Product scope decisions recorded; detailed implementation remains out of scope.
**Source:** Product-owner decisions consolidated in this repository. The original handoff was provided externally and is not included in this repository.
**Scope:** Product behavior and acceptance constraints; this document does not authorize implementation, Prisma changes, or migrations.

**Document role:** Detailed requirements companion to the [Training Tracker product overview](../product-overview.md), which is the maintained high-level reference. Keep detailed rules and open questions here; record approved scope changes in both documents.

## Product goal

Provide a mobile-first PWA for administrators and users to manage groups, schedules, absences, profiles, package-funded sessions, and individual training programs. Daily per-user attendance-taking, monthly balances, and separate make-up credits are not launch requirements.

## Roles, accounts, and primary journeys

- Each account has exactly one role: `ADMIN` or `USER`. Administrators manage users, assign roles, manage groups/schedules/offers/invitations, allocate packages, and record confirmations according to the approved policies.
- The first administrator is identified by a deployment-configured email allowlist, disabled after successful bootstrap; operator-led recovery is used if all admins lose access. Branding is supplied through non-secret public runtime JSON. Any remaining tenant/deployment secret contract is deferred.
- Admin-created invitations create pending local users immediately. Email is sent automatically; the pending user is activated after first successful Entra sign-in only when the verified email exactly matches the invitation. Links expire after seven days; resend revokes the previous link. WhatsApp is manual link sharing. No public self-sign-up or SMS MFA at launch.
- Canonical account states are `PENDING_INVITATION`, `ACTIVE`, `SUSPENDED`, and `DEACTIVATED`. Matching invitation sign-in activates the pending account; admins may suspend/reactivate active accounts. Deactivated accounts cannot access protected features; no in-app reactivation path is defined. Invitation acceptance does not assign group membership; admins assign membership separately.
- Administrators alone suspend/reactivate accounts and manage email/roles. Users may request group pause/stop; admins approve and apply the change. Recovery directs users to contact an administrator. Deactivation retains history, releases group capacity, and anonymizes identifiers under a legally approved retention schedule. No user data export is required.
- Users edit display name, optional phone, account-level theme, and language. Administrators alone read/edit optional injury/constraint notes, collected only with explicit user consent and removed when consent is withdrawn. Exact retention durations remain deferred.
- Users may belong to multiple groups. Individual programs and admin-scheduled sessions are available to active users without requiring group membership. No separate group-owner role or ownership restriction is defined; detailed resource-level permissions remain deferred.

Groups have a configurable display identity, an explicit active-member capacity from 3–8, no guests, and no over-capacity exception. Capacity reduction below active membership is blocked. Admins assign memberships. Groups are archived rather than deleted, preserving history; locations are not in launch scope.

## Schedule, attendance, absence, and reservation rules

- Use `Europe/Warsaw` local civil time for schedules, cutoffs, holidays, and package expiry; recurring sessions retain local clock time through daylight-saving changes. Administrators maintain Poland's national holidays, which automatically skip sessions.
- A `GroupScheduleRule` is a recurring template, not itself a calendar event. Dated `TrainingSession` records are the individual occurrences shown on the calendar and are independently editable.
- Schedule edits update existing future sessions and preserve past sessions; schedule versioning is not used. Moving one session or future sessions for one group preserves reservations and emails affected users.
- Admins explicitly publish next-month sessions before users can see them. Admin-managed custom closure dates cancel all sessions across groups on that local date.
- Session cancellations and custom closures email affected users. Cancellation takes effect even if email delivery fails; retry is asynchronous. Admin UI does not show cancellation delivery status.
- Active group members are automatically reserved for regular group sessions. Admins assign package sessions to upcoming classes; an uncovered class is not reserved and raises an in-app admin alert. Users see assignments in-app, with no email per session.
- Users have no self-service session booking at launch. Admins create individual sessions for active users; group reservations require active membership in that group. Prevent overlapping assignments. No waitlist.
- Users report absences. At least 16 hours' notice, inclusive at exactly 16 hours, restores the package reservation. Late cancellation and no-show consume it without a second charge. Admin-cancelled sessions restore reservations. Stopping or suspending cancels future bookings and restores reservations; deactivation releases capacity. Admin decides existing reservations on pause.
- Session completion consumes package reservations for all booked users. Admins may reverse completion with minimal correction history. There is no daily per-user attendance workflow.

## Package and payment requirements

- Packages are the sole launch payment model. Monthly balances, debt, forecasts, separate payment-method ledgers, partial payments, payment methods, and in-app refunds are out of scope.
- Admins create active package offers. Users can view offer session count, list price, percentage discount, final price, eligibility, and expiry terms. Currency is PLN; discounted final prices round to whole złoty.
- Purchase is arranged outside the app. An admin assigns the selected offer and confirms full payment; the purchase stores offer/price/scope snapshot, confirmation time, and confirming admin. Packages are non-transferable.
- A package lasts six calendar months from confirmed payment through end of that anniversary date in `Europe/Warsaw`. Expiry continues during pause, suspension, and deactivation; there are no extensions. A covered session must start by expiry. Expiry notices are in-app only.
- Each offer defines eligible session scope. When several packages qualify, allocate the soonest-expiring eligible one. Admins assign package reservations to upcoming group classes; uncovered upcoming classes are not reserved and alert admins.
- Reserve package capacity at assignment; consume it only when an admin completes the session, for all booked users. Timely absence and admin cancellation restore the reservation; late cancellation and no-show consume it, without a second charge. Admin completion reversal retains minimal history.
- Keep payment confirmation on the package purchase record, not a separate payment ledger. No in-app refunds, transfers, or expiry extensions.
- Future package-rule tests should use dated scenarios, especially expiry, assignment, absence, cancellation, and completion reversal.

## Profile and privacy requirements

- Users may provide optional free-text prior-training history. Admins create structured exercise/goal programs and record completion status/date; users can view but not edit program progress.
- Users edit display name, optional phone, account-level theme, and language. Admins manage email and roles.
- Optional injury/constraint notes require explicit user consent and are admin-only for read/edit; remove them when consent is withdrawn. Exact legal retention schedule remains deferred.
- Account deactivation retains linked history and anonymizes identifiers under an approved retention policy; no user data export is required.

## UI and calendar

- Mobile-first responsive interface; theme choices are System/Light/Dark with System default. Launch languages are Polish (default) and English.
- Support current iOS Safari, Android Chrome, and current desktop Chrome/Edge/Firefox/Safari. Require semantic controls, keyboard access, and readable contrast without claiming formal WCAG conformance.
- Group colors are distinct and consistently applied.
- Administrator and user schedules use one month-at-a-time calendar with month navigation, not two stacked month calendars.
- User Reservations also uses one navigable calendar; selecting a day filters sessions, and a clear action restores all eligible sessions.
- The next month is an administrator-managed draft with an explicit publish action; user visibility follows publication.

## Open and deferred items

- Exact legal retention periods and any remaining tenant/deployment secret contract require review; do not invent them.
- Detailed resource-level permissions, configuration file contract beyond public branding/runtime bootstrap distinction, the operator recovery procedure, and implementation details remain to be specified.
- No vacation requests, SMS MFA, waitlists, WhatsApp integration, in-app refunds, monthly balances, separate make-up entitlements, or user-initiated booking are included at launch.
- The full decision record is in [`open-requirements-questions.md`](open-requirements-questions.md); keep the overview and conceptual model aligned. The Prisma schema remains provisional and is not approved by this requirements document.

## Quality and regression expectations

- Future implementation must test explicit timestamp boundaries, especially the inclusive 16-hour cutoff, expiry end-of-day, membership/capacity transitions, package allocation, cancellation and completion reversal.
- Verify persisted data across refreshes and multiple accounts; mocked/local browser state alone is not proof of persistence, backend correctness, or concurrency safety.
- Do not add regression assumptions for deferred monthly balances, make-up credits, cash/BLIK, or user booking.
- Validate mobile and desktop layouts. Distinguish unit/integration/E2E results from manual tenant/database or simulated-state checks; do not claim unrun coverage.

## Delivery order

1. Review the product scope, conceptual domain model, and unresolved policy decisions before implementation.
2. Resolve remaining policy and privacy decisions; document package and schedule edge-case scenarios.
3. Approve the conceptual model before any Prisma schema or migration work.
4. Treat runtime implementation and verification as later work requiring separate authorization.
