# User and training domain data model proposal

**Status:** Proposed; approve policy decisions before migrations or application implementation.  
**Related:** `training-management-requirements.md`, authentication ADR `docs/adr/0010-authentication-architecture.md`.

**Document role:** Proposed domain-model detail companion to the [Training Tracker product overview](../product-overview.md). This is not the current database schema; keep the overview aligned when model decisions change.

## Design principles

- Separate the login identity from the product profile. The authentication provider's stable `(issuer, subject)` identifies an account; email is contact data and is not a safe account-linking key.
- Keep exactly one server-owned role (`ADMIN` or `USER`) per account. The first administrator is identified by a deployment-configured email allowlist that is disabled after successful bootstrap; operator-led recovery is selected. Branding comes from non-secret public runtime JSON.
- Model group membership with its own record because a user can belong to multiple groups and membership can be active, paused, stopped, or suspended; retain history.
- Model dated session reservations separately from attendance. Regular group members are automatically reserved, but package capacity is allocated by admins; no daily per-user attendance workflow is included.
- Keep package purchase/payment confirmation and package reservation/redemption history on conceptual package entities; monthly balances, separate payment ledgers, make-up credits, and extensions are not launch scope.
- Use stable IDs, timestamps, explicit status transitions, unique constraints, and transactional operations for capacity-sensitive booking/payment changes.
- Collect the minimum profile data needed. Optional injury/constraint notes require explicit consent, are admin-only, and are removed when consent is withdrawn; exact retention periods remain deferred.

## Proposed entities

| Entity                      | Key attributes and relationships                                                                      | Notes                                                                                                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `User`                      | id, displayName, email, optional phone, role (`ADMIN` or `USER`), theme, language, status, timestamps | One local role per account; lifecycle states are `PENDING_INVITATION`, `ACTIVE`, `SUSPENDED`, and `DEACTIVATED`. Admins manage email/role. Theme is System/Light/Dark (System default); language is Polish/English (Polish default). |
| `ExternalIdentity`          | userId, issuer, subject, provider, createdAt; unique `(issuer, subject)`                              | Stable identity mapping; do not auto-link by email. Additional providers require explicit authenticated linking.                                                                                                                     |
| `Invitation`                | pendingUserId, email, role, tokenHash, expiresAt, status, delivery status, invitedBy                  | Creates the pending local user immediately; exact verified Entra email accepts it. Seven-day expiry; resend revokes prior link. Acceptance activates the account but does not assign group membership.                               |
| `UserProfile`               | userId, optional prior-training history, optional injury/constraint note, consent metadata            | Injury/constraint notes are optional, admin-only, require explicit consent, and are removed when consent is withdrawn. Exact retention duration is deferred.                                                                         |
| `Group`                     | id, name, color, memberCapacity (3–8), status                                                         | No guests; no over-capacity exception; lowering capacity below active membership is blocked. Groups archive rather than delete.                                                                                                      |
| `GroupMembership`           | groupId, userId, status, joinedAt, leftAt, requestedAt, approvedBy                                    | Users may belong to multiple groups. Pause retains capacity; stop/deactivation releases capacity; rejoin/resume requires admin approval. Suspension retains membership and capacity.                                                 |
| `GroupScheduleRule`         | groupId, weekday, local start time, duration, effective dates                                         | Recurring local-time template in `Europe/Warsaw`; holidays are admin-managed Polish dates; no training locations.                                                                                                                    |
| `SchedulePublication`       | month, status, createdBy, publishedAt                                                                 | Users see next-month sessions only after admin publication; no schedule versioning.                                                                                                                                                  |
| `TrainingSession`           | groupId, scheduleRuleId?, startsAt, endsAt, status, completedAt, completedBy                          | Dated occurrence. Recurrence changes update future sessions; past sessions remain unchanged. Single/future group reschedules preserve reservations.                                                                                  |
| `IndividualTrainingProgram` | userId, createdBy, goals, timestamps                                                                  | Admin-managed structured exercise/goal program; admin records exercise/goal completion status/date.                                                                                                                                  |
| `IndividualSession`         | userId, startsAt, endsAt, status, completion fields                                                   | Admin-scheduled for active users; group membership is not required. Same package and cancellation rules apply.                                                                                                                       |
| `Reservation`               | sessionId, userId, purchaseId?, status, createdAt, cancelledAt                                        | Regular active group members are automatically reserved; admins allocate package capacity. Uncovered sessions are not reserved. Prevent overlapping assignments.                                                                     |
| `Absence`                   | sessionId, userId, reportedAt, status                                                                 | At least 16 hours before start (inclusive) restores package reservation; late cancellation/no-show consumes it.                                                                                                                      |
| `TrainingPackageOffer`      | id, name, sessionCount, listPrice, percentDiscount, finalPricePLN, eligibilityScope, active status    | Admin-managed; percentage discounts round to whole PLN. Offer defines eligible sessions.                                                                                                                                             |
| `PackagePurchase`           | userId, offerSnapshot, paidAt, confirmedBy, expiresAt, status                                         | Full payment confirmed by admin; stores offer/price/scope snapshot. Six calendar months through anniversary-date end in `Europe/Warsaw`; non-transferable, no extensions.                                                            |
| `PackageReservation`        | purchaseId, reservationId, status, assignedAt, consumedAt, correction metadata                        | Reserves capacity at assignment; completion consumes it for all booked users. Timely absence/admin cancellation restores it; late absence/no-show consumes it. Minimal correction history supports admin reversal.                   |
| `NotificationOutbox`        | id, type, payload, createdAt, dispatchedAt, status                                                    | Transactional notification intent; dispatcher enqueues Azure Storage Queue messages for API-process consumer and Azure Communication Services Email.                                                                                 |

## Relationships (conceptual)

```mermaid
erDiagram
  USER ||--o| USER_PROFILE : has
  USER ||--o{ EXTERNAL_IDENTITY : authenticates_as
  USER ||--o{ INVITATION : receives
  USER ||--o{ GROUP_MEMBERSHIP : joins
  GROUP ||--o{ GROUP_MEMBERSHIP : contains
  GROUP ||--o{ GROUP_SCHEDULE_RULE : repeats
  SCHEDULE_PUBLICATION ||--o{ TRAINING_SESSION : publishes
  GROUP_SCHEDULE_RULE o|--o{ TRAINING_SESSION : generates
  USER ||--o{ RESERVATION : assigned
  TRAINING_SESSION ||--o{ RESERVATION : includes
  USER ||--o{ ABSENCE : reports
  TRAINING_SESSION ||--o{ ABSENCE : has
  USER ||--o{ INDIVIDUAL_TRAINING_PROGRAM : follows
  USER ||--o{ INDIVIDUAL_SESSION : assigned
  TRAINING_PACKAGE_OFFER ||--o{ PACKAGE_PURCHASE : offered_as
  USER ||--o{ PACKAGE_PURCHASE : owns
  PACKAGE_PURCHASE ||--o{ PACKAGE_RESERVATION : funds
  RESERVATION ||--o| PACKAGE_RESERVATION : reserves
```

## Important constraints to validate in implementation design

- A user's access to group/session/profile/payment data is based on server-side user, role, and membership records, not UI filters.
- Group membership history must make it possible to determine whether a user was a member at a relevant time.
- Membership/capacity changes and reservation allocation must preserve the configured 3–8 active-member capacity; no guests or over-capacity exception.
- Use `Europe/Warsaw` local civil time for schedules and expiry. Holiday dates are admin-managed Polish holidays; skip matching sessions.
- Package offer edits never alter the purchase snapshot. Package reservation allocation must be atomic and cannot reserve the same purchased session twice.
- Session completion consumes the reserved package session for every booked user. Admin cancellation and timely absence restore reservations; late cancellation/no-show consume them. Admin completion reversal retains minimal correction history.
- Package expiry is six calendar months through the end of the anniversary date in `Europe/Warsaw`; sessions must start by expiry. Expiry does not pause during membership/account pause, suspension, or deactivation; no extension or in-app refund is supported.
- Notification intent is written to PostgreSQL in the same transaction as the domain change. Dispatch to Azure Storage Queue and API-process email consumer is retryable; schedule changes do not depend on email success. Invitation delivery status is visible; cancellation status is not.
- Sensitive injury/constraint notes require explicit consent, admin-only access, and removal on consent withdrawal; exact legal retention periods remain deferred.

## Decisions needed before schema implementation

1. Detailed resource-level permissions, non-secret runtime config and remaining tenant/deployment secret contract, and exact legal retention periods.
2. Implementation details for reservation concurrency, completion reversal history, schedule change history, and notification retry/dead-letter handling.
3. Any future scope changes (monthly balances, make-up entitlements, vacation requests, SMS MFA, waitlists, WhatsApp integration, refunds, or user-initiated booking) require explicit product approval.
