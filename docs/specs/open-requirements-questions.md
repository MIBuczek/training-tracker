# Open product and data-model questions

**Status:** Decision record; remaining items are explicitly marked open/deferred. No implementation is authorized by this document.
**Purpose:** Collect decisions required before finalizing the database schema, migrations, and production workflows.  
**Related:** `training-management-requirements.md`, `user-and-domain-data-model.md`, and GitHub issue [#16](https://github.com/MIBuczek/training-tracker/issues/16).

**Document role:** Detailed decision checklist companion to the [Training Tracker product overview](../product-overview.md). Once an answer is approved, update the overview and the relevant detailed specification; do not treat an unanswered item here as a product rule.

## How to use this document

Record future answers as **Decided**, **Proposed**, or **Deferred**, with the decision owner and date. Decisions below reflect the approved launch scope; unresolved legal retention periods and unspecified configuration contracts remain deferred.

## 1. Users, invitations, access, and roles

1. **Decided:** Each account has exactly one role, `ADMIN` or `USER`, assigned at account creation. Admin invitations may create either role; ordinary post-creation role changes are prohibited. The recovery command is the sole post-creation role-change exception. At least one active admin must remain.
2. **Decided:** First-admin bootstrap uses a deployment-configured email allowlist, disabled after successful bootstrap. If all admins lose access, an operator with a dedicated Azure RBAC assignment may run a one-time command targeting a verified Entra `(issuer, subject)`. It may create an `ADMIN` if no local identity exists or reactivate/promote a matching suspended/deactivated account. The command records operator, target identity, prior/resulting status and role, timestamp, outcome, and required incident reference. **Open:** Exact command runbook. The PWA receives non-secret Entra settings through public runtime JSON; API validation settings use server deployment configuration and secrets stay in a secret store. **Open:** Deployment variable names/wiring.
3. **Decided:** Admin-created invitations create pending local users; the invitee's first successful sign-in with the exact Entra-verified invitation email accepts and activates that same user. Invitation acceptance does not assign group membership; an administrator assigns membership separately. Public self-sign-up is not in launch scope.
4. **Decided:** Admins manage email and alone suspend/reactivate/deactivate accounts; users cannot deactivate themselves. Recovery directs users to contact an administrator. Admins may reactivate a deactivated account after identity verification, but only before identifiers are anonymized; former memberships are not restored automatically and must be reassigned subject to capacity. Deactivation immediately disables protected access, releases group capacity, and retains linked history; identifiers are anonymized only after the retention period (duration pending legal approval).
5. **Decided:** Display name and phone are profile fields; phone is optional. Users edit display name, phone, theme, and language; admins manage email and prior-training history, which users may view but not edit. Preferences are account-level.
6. **Decided:** A second provider may be linked only through an explicit authenticated linking flow. An invitation accepts only an exact matching Entra-verified email; mismatches go to administrator support.
7. **Decided:** Invitations are emailed automatically, expire after seven days, and resending revokes the previous link. Admins can view invitation delivery status. WhatsApp is manual link sharing, not an integration.
8. **Decided:** Users can request pause/stop, see pending/approved/declined status, and withdraw a pending request; admin action is required to apply it. Pausing retains capacity and read-only access to that group's published calendar/member display names; stopping releases capacity and ends group-content access. Resume/rejoin requires admin approval. For each pause, the approving admin must choose whether existing future reservations remain or are cancelled; stopping cancels future reservations and restores package reservations under the normal rules.
9. **Decided:** Canonical account states are `PENDING_INVITATION`, `ACTIVE`, `SUSPENDED`, and `DEACTIVATED`. Successful matching invitation sign-in transitions pending to active; admins may suspend/reactivate active accounts. Admins may reactivate deactivated accounts after identity verification (only before identifiers are anonymized), with group memberships reassigned separately; locked-out users contact an administrator.
10. **Decided access baseline:** Admins have application-wide user/group management scope. Users see their own records and current membership status, not stopped-membership history. Active and paused group members see all published sessions plus member/participant display names, but not other users' absence/reservation status or contact details; stopped membership ends group-content access. Users see full details of their own packages and program progress. Users may report, correct, or withdraw their own absence before session start, but cannot change the underlying assignment. Only admins may edit account email, deactivate accounts, or manage prior-training history. **Open:** Fine-grained resource/action authorization beyond this baseline.
11. **Deferred:** Exact retention durations for account identifiers and linked records await legal/privacy review. Approval is tracked as a follow-up, not a production-launch gate; use data minimization and documented interim handling. No user data-export feature is required.

## 2. Groups, schedules, and publication

1. **Decided:** Admins manage groups and schedules. The single-role model has no trainer role.
2. **Decided:** Groups have an explicit active-member capacity from 3–8, no guests, and no over-capacity exception. Capacity reduction below active membership is blocked. Groups are archived, preserving history; training locations are out of scope.
3. **Decided:** Admins assign users to groups; a user may belong to multiple groups. Membership status is `ACTIVE`, `PAUSED`, `SUSPENDED`, or `STOPPED`. A pause (user-requested, admin-approved) retains capacity and read-only group access, with per-pause admin choice over existing future reservations. An admin-imposed membership suspension retains capacity but removes group-content access and cancels future reservations (restoring package reservations). Stopping releases capacity, ends group-content access, and cancels future reservations. Membership suspension is distinct from the account-level `SUSPENDED` state (which disables sign-in); account suspension does not by itself change membership status or capacity.
4. **Decided:** Use `Europe/Warsaw` local civil time through daylight-saving changes. Admins maintain Polish national holidays; scheduled sessions on those holidays are skipped automatically. Schedule versioning is not used.
5. **Decided:** Recurrence changes update existing future sessions and preserve past sessions. Moving one session or future sessions for one group preserves reservations and emails affected users.
6. **Decided:** Next-month sessions are visible to users only after admin publication. Admin-managed custom closure dates cancel all sessions across groups on that local date.
7. **Decided:** Session cancellation, whole-day cancellation, and custom closure notify affected users by email. Cancellation proceeds if email fails; delivery retries asynchronously. Exhausted retries go to a dead-letter queue and create an in-app admin alert with a minimal failure summary and retry action. Admins manage email templates. Invitation delivery status is visible; cancellation delivery status is not.
8. **Deferred:** Exact schedule-edit history/audit detail and exact deployment variable names/secret-store wiring.

## 3. Reservations, absences, make-ups, and attendance

1. **Decided:** There is no user-initiated booking at launch. Active group members are automatically reserved for regular sessions; admins assign package sessions to upcoming classes. Admins schedule individual sessions for active users.
2. **Decided:** Users must have active membership in a group to be reserved for its sessions. Individual sessions do not require group membership. Overlapping assignments are prevented; there is no waitlist.
3. **Decided:** A timely absence is at least 16 hours before start, inclusive at exactly 16 hours, and restores the package reservation only. Late cancellation and no-show consume the reserved package session, with no second charge.
4. **Decided:** Admin-cancelled sessions restore package reservations. Completion consumes package reservations for all booked users; admin may reverse completion with minimal correction history. No per-user attendance workflow is included.
5. **Decided:** Users see reservations in-app; no per-session reservation emails are sent. Schedule moves preserve reservations and email affected users.
6. **Deferred:** Any future user self-booking, waitlist, vacation requests, or per-user attendance feature is outside launch scope.

## 4. Payments, balances, and financial audit

1. **Decided:** Prepaid packages are the sole launch payment model. Monthly balances, debt, forecasts, separate payment ledger, partial payments, payment methods, and in-app refunds are out of scope.
2. **Decided:** Offers are admin-managed; users can view active offers and terms. Purchase is arranged outside the app; admin records full payment and assigns the package. Store offer/price snapshot, paid confirmation time, and confirming admin on the purchase.
3. **Decided:** Currency is PLN. Offers use percentage discounts; final price rounds to whole złoty. Packages are non-transferable and offer-defined in eligible scope.
4. **Decided:** Package usage corrections retain minimal history. Admin may reverse session completion; exact event fields remain implementation detail, but a basic correction record is required.

## 5. Training packages and session consumption

1. **Decided:** Packages expire six calendar months from confirmed payment, through the end of the anniversary date in `Europe/Warsaw`. A session must start by expiry; package validity does not extend during pause, suspension, or deactivation.
2. **Decided:** Each offer defines eligible sessions; purchase preserves scope. The soonest-expiring eligible package is assigned first. Admins allocate reservations; uncovered upcoming group sessions alert admins. Reservation allocation is visible in-app.
3. **Decided:** Timely absence/admin cancellation restores a reserved package session; late cancellation/no-show consumes it. No separate make-up credits, expiry extensions, transfers, or in-app refunds.
4. **Decided:** Expiry notices are in-app only. Exact legal retention periods for financial/package records remain deferred to privacy/legal review.

## 6. Profile, preferences, and privacy

1. **Decided:** User edits display name, optional phone, theme, and language; admin manages email/roles. Theme is System/Light/Dark (System default); language is Polish (default) or English. Preferences follow the account.
2. **Decided:** Optional free-text prior-training history is recorded by admins (for example during onboarding); users may view their own but cannot edit it. Admins create structured exercise/goal programs and record completion status/date.
3. **Decided:** Optional injury/constraint notes require explicit user consent and are admin-only. Users submit consent-withdrawal requests for admin review and can see pending/approved/declined status; approved withdrawal removes the note. Avoid unnecessary medical details.
4. **Decided:** Account deletion is deactivation; linked history is retained and identifiers are anonymized only after the retention period (duration pending legal approval). A deactivated account is reactivatable only before anonymization. No data-export feature is required.
5. **Deferred:** Exact legal retention periods and privacy/legal basis review remain open; do not invent durations.

## 7. Vacation and closure policy

1. **Decided:** User vacation requests and date-range vacation workflows are out of launch scope.
2. **Decided:** Admin-managed Polish holidays automatically skip sessions. Admin-managed custom closure dates cancel all sessions across groups on that local date, notify affected users, and restore package reservations.

## 8. Operational and product decisions

1. **Decided:** Use Azure Communication Services Email and Azure Storage Queue. NestJS writes notification intent to a PostgreSQL transactional outbox; a dispatcher enqueues work; a consumer in the API process sends/retries email. Exhausted retries go to a dead-letter queue and alert admins. Admins manage email templates. Invitation delivery status is visible to admins; cancellation delivery status is not.
2. **Decided:** Support current iOS Safari, Android Chrome, and current desktop Chrome/Edge/Firefox/Safari. Require semantic controls, keyboard access, and readable contrast, aiming for WCAG 2.2 AA where practical without claiming formal conformance.
3. **Decided:** Out of launch scope: monthly balances/debt, separate make-up credits, vacation requests, SMS MFA, waitlists, WhatsApp integration, in-app refunds, training locations, and user-initiated session booking.

## Approval checklist before database design

- [x] Enrollment, invitation acceptance, identity linking, and account lifecycle are decided; exact legal retention periods remain deferred.
- [x] `ADMIN`/`USER` role cardinality, role immutability after creation, the recovery-only exception, first-admin allowlist lifecycle, user-facing access boundaries, and group membership lifecycle are recorded.
- [x] `Europe/Warsaw` local time, Poland holiday handling, schedule publication/edit rules, and group capacity are decided.
- [x] Reservation, absence, cancellation, completion, and no-attendance-workflow policies are decided.
- [x] Package-only launch finance, purchase confirmation, price rounding, and correction history are recorded.
- [x] Package eligibility, allocation, expiry, absence/cancellation, and refund exclusions are decided.
- [x] Profile fields/preferences, sensitive-note consent/access, and account deactivation are decided; exact retention periods remain deferred.
- [x] Vacation requests and other listed out-of-scope features are explicitly excluded.
- [ ] Fine-grained `ADMIN`/`USER` resource/action rules beyond the recorded user-facing baseline and the exact operator recovery runbook are specified before authorization/recovery implementation.
- [ ] Each decision is reflected consistently in the requirements and data-model proposal before schema/migration work begins.
