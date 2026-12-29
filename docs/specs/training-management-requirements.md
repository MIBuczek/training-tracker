# Training management product requirements

**Status:** Product scope decisions recorded; detailed implementation remains out of scope.
**Source:** Product-owner decisions consolidated in this repository. The original handoff was provided externally and is not included in this repository.
**Scope:** Product behavior and acceptance constraints; this document does not authorize implementation, Prisma changes, or migrations.

**Document role:** Detailed requirements companion to the [Training Tracker product overview](../product-overview.md), which is the maintained high-level reference. Keep detailed rules and open questions here; record approved scope changes in both documents.

## Product goal

Provide a mobile-first PWA for administrators and users to manage groups, schedules, absences, profiles, package-funded sessions, and individual training programs. Daily per-user attendance-taking, monthly balances, and separate make-up credits are not launch requirements.

## Roles, accounts, and primary journeys

- Each account has exactly one role: `ADMIN` or `USER`, assigned when the account is created. An admin may invite either role; ordinary role changes are prohibited. The one-time recovery command is the sole post-creation role-change exception. Administrators manage users, groups/schedules/offers/invitations, allocate packages, and record confirmations according to the approved policies.
- The first administrator is identified by a deployment-configured email allowlist, disabled after successful bootstrap. If all admins lose access, an operator with a dedicated Azure RBAC assignment may use a one-time command targeting a verified Entra `(issuer, subject)`. It may create an `ADMIN` if no local identity exists or reactivate/promote a matching suspended/deactivated account. The command must record operator, target identity, prior/resulting status and role, timestamp, outcome, and required incident reference; the exact runbook remains to be specified. Branding and non-secret SPA Entra settings are supplied through public runtime JSON; API validation settings are supplied through server deployment configuration, with secrets in a secret store.
- Admin-created invitations create pending local users immediately. Email is sent automatically; the pending user is activated after first successful Entra sign-in only when the verified email exactly matches the invitation. Links expire after seven days; resend revokes the previous link. WhatsApp is manual link sharing. No public self-sign-up or SMS MFA at launch.
- Canonical account states are `PENDING_INVITATION`, `ACTIVE`, `SUSPENDED`, and `DEACTIVATED`. Matching invitation sign-in activates the pending account; admins may suspend/reactivate active accounts. Admins may reactivate a deactivated account after identity verification, but only before its identifiers are anonymized; former group memberships are not restored automatically and must be reassigned subject to capacity. Invitation acceptance does not assign group membership; admins assign membership separately.
- Only admins may suspend/reactivate/deactivate accounts; users cannot deactivate themselves. Users with access problems contact an administrator. Deactivation immediately disables protected access, releases group capacity, and retains linked history; identifiers are anonymized only after the retention period elapses (duration pending legal approval, tracked as a follow-up and not a production-launch gate), so a deactivated account can be reactivated only before anonymization. No user data export is required.
- Users edit display name, optional phone, account-level theme, and language; admins manage email and optional prior-training history, which users may view but not edit. Administrators alone read/edit optional injury/constraint notes, collected only with explicit user consent. A user submits consent-withdrawal requests for admin review and can see pending/approved/declined status; approved withdrawal removes the note.
- Users may belong to multiple groups. Admins have application-wide user and group management scope, and at least one active admin must remain. Users see their own records and current membership status, not stopped-membership history. Active and paused group members see all published sessions, group-member and participant display names, but not other users’ absence/reservation status or contact details. Stopped membership ends group-content access. Users see full details of their own package purchases and their own admin-recorded program progress. Individual programs and admin-scheduled sessions are available to active users without requiring group membership. Fine-grained resource/action authorization beyond this baseline remains open.

Groups have a configurable display identity, an explicit active-member capacity from 3–8, no guests, and no over-capacity exception. Capacity reduction below active membership is blocked. Admins assign memberships. Groups are archived rather than deleted, preserving history; locations are not in launch scope.

## Schedule, attendance, absence, and reservation rules

- Use `Europe/Warsaw` local civil time for schedules, cutoffs, holidays, and package expiry; recurring sessions retain local clock time through daylight-saving changes. Administrators maintain Poland's national holidays, which automatically skip sessions.
- A `GroupScheduleRule` is a recurring template, not itself a calendar event. Dated `TrainingSession` records are the individual occurrences shown on the calendar and are independently editable.
- Schedule edits update existing future sessions and preserve past sessions; schedule versioning is not used. Moving one session or future sessions for one group preserves reservations and emails affected users.
- Admins explicitly publish next-month sessions before users can see them. Admin-managed custom closure dates cancel all sessions across groups on that local date.
- Session cancellations and custom closures email affected users. Cancellation takes effect even if email delivery fails; retry is asynchronous. After configured automatic retries are exhausted, email jobs move to a dead-letter queue and alert admins. Admins manage email templates. Invitation delivery status is visible in the admin UI; cancellation delivery status is not.
- Active group members are automatically reserved for regular group sessions. Admins assign package sessions to upcoming classes; an uncovered class is not reserved and raises an in-app admin alert. Users see assignments in-app, with no email per session.
- Users have no self-service session booking at launch. Admins create individual sessions for active users; group reservations require active membership in that group. Prevent overlapping assignments. No waitlist.
- Users may report, correct, or withdraw their own absence before session start; they cannot change the underlying session assignment. Group members may see participant names but not another user's absence/reservation status. At least 16 hours' notice, inclusive at exactly 16 hours, restores the package reservation. Late cancellation and no-show consume it without a second charge. Admin-cancelled sessions restore reservations. Stopping or suspension cancels future bookings and restores package reservations; stopping (or account deactivation) releases capacity. When approving each pause, an admin must explicitly choose whether existing future reservations remain or are cancelled; cancellation restores package reservations under the normal rules.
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

- Users may view optional free-text prior-training history; only admins create or edit it. Admins create structured exercise/goal programs and record completion status/date; users can view their own program and progress but cannot edit it.
- Users edit display name, optional phone, account-level theme, and language. Admins manage email and assign the immutable role at account creation; users cannot change email or deactivate their own account.
- Optional injury/constraint notes require explicit user consent and are admin-only for read/edit; remove them when consent is withdrawn. Exact legal retention schedule remains deferred.
- Account deactivation disables protected access, releases group capacity, and retains linked history; identifiers are anonymized only after the retention period, so reactivation is possible only before anonymization. No user data export is required.

## UI and calendar

- Mobile-first responsive interface; theme choices are System/Light/Dark with System default. Launch languages are Polish (default) and English.
- Support current iOS Safari, Android Chrome, and current desktop Chrome/Edge/Firefox/Safari. Require semantic controls, keyboard access, and readable contrast, aiming for WCAG 2.2 AA where practical without claiming formal conformance.
- Group colors are distinct and consistently applied.
- Administrator and user schedules use one month-at-a-time calendar with month navigation, not two stacked month calendars.
- User Reservations also uses one navigable calendar; selecting a day filters sessions, and a clear action restores all eligible sessions.
- The next month is an administrator-managed draft with an explicit publish action; user visibility follows publication.

## Open and deferred items

- Exact legal retention periods require review; do not invent them. Approval is a tracked follow-up, not a production-launch gate; apply data minimization and interim handling. Exact deployment variable names and secret-store wiring remain implementation details.
- Fine-grained resource/action permissions beyond the confirmed baseline and the exact operator recovery runbook remain to be specified.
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
