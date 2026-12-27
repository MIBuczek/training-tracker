# User and training domain data model proposal

**Status:** Proposed; approve policy decisions before migrations or application implementation.  
**Related:** `training-management-requirements.md`, authentication ADR `docs/adr/0010-authentication-architecture.md`.

## Design principles

- Separate the login identity from the product profile. The authentication provider's stable `(issuer, subject)` identifies an account; email is contact data and is not a safe account-linking key.
- Keep application roles server-owned. A user is not a coach because of a client-supplied field or provider profile claim. Safe coach assignment/bootstrap is a separate administration policy.
- Model group membership with its own record because a person can join/leave groups over time and the coach invites a person into a specific group.
- Model schedule occurrences and participation events explicitly. Do not encode absence/make-up history only as mutable flags on a user or calendar cell.
- Treat displayed balance as a derived view over auditable financial events, not the sole source of truth. Audit current calculation behavior before replacing it.
- Use stable IDs, timestamps, explicit status transitions, unique constraints, and transactional operations for capacity-sensitive booking/payment changes.
- Collect the minimum profile data needed. Health/injury details remain out of scope until privacy and retention decisions are approved.

## Proposed entities

| Entity                                     | Key attributes and relationships                                                                | Notes                                                                                                                                                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `User`                                     | id, status, role, createdAt, updatedAt                                                          | Authentication/local account lifecycle; keep email uniqueness/linking policy explicit. Existing schema has email, name, role.                                                           |
| `ExternalIdentity`                         | userId, issuer, subject, provider, createdAt; unique `(issuer, subject)`                        | Stable identity mapping required by the Entra ADR; do not auto-link by matching email.                                                                                                  |
| `TraineeProfile`                           | userId, display/contact fields, open-ended training history/goal, timestamps                    | Separate optional product profile from identity. Decide required fields and self-enrollment first. No measurements in first registration.                                               |
| `Group`                                    | id, name, color, standardCapacity, price policy, makeUpAllowed, active                          | Capacity exception and outside-group rules are enforced in reservation logic, not by setting capacity to unlimited. Price policy/version needs a decision.                              |
| `GroupScheduleRule`                        | groupId, weekday, local start time, duration/location as needed, effective dates                | Recurring template; timezone and exceptions/holidays require decisions.                                                                                                                 |
| `GroupMembership`                          | groupId, userId, status, joinedAt, leftAt, invitedBy                                            | Supports invitation, own-group capacity exception, and history.                                                                                                                         |
| `SchedulePublication`                      | month, status/draft version, createdBy, publishedAt                                             | A future month remains editable draft until an explicit publish transition. Define month timezone and publication permissions.                                                          |
| `TrainingSession`                          | groupId, startsAt, endsAt, capacity snapshot/policy, price snapshot/policy, publication/version | Concrete scheduled occurrence; snapshots may be needed so later group edits do not silently rewrite history. Confirm snapshot semantics.                                                |
| `Reservation`                              | sessionId, userId, bookingType (regular/make-up/extra), status, createdAt/cancelledAt           | Unique active reservation per user/session; transactional capacity and eligibility checks. Preserve cancellation history.                                                               |
| `Absence`                                  | sessionId, userId, reportedAt, kind, fee outcome/policy reference                               | Record when absence was reported and the applicable cutoff; distinguish planned absence from missed/unreported attendance.                                                              |
| `MakeUpEntitlement` or derived entitlement | source absence/session, userId, status, redeemedByReservationId                                 | Choose explicit ledger-like entitlement or derive only after auditing rules; prevent double redemption and disallow for configured groups.                                              |
| `Payment`                                  | userId, amount, method (cash/BLIK), receivedAt, confirmedBy, status, reference                  | Record actual payment separately from charges/credits. Never infer payment from a balance edit.                                                                                         |
| `BalanceEntry`                             | userId, signed amount, type, effectiveAt, source reference, createdBy, reason                   | Append-only charge/credit/manual-adjustment ledger proposal. Calculation and signs/currency/rounding require scenario approval. Corrections use compensating entries, not silent edits. |

## Relationships (conceptual)

```mermaid
erDiagram
  USER ||--o| TRAINEE_PROFILE : has
  USER ||--o{ EXTERNAL_IDENTITY : authenticates_as
  USER ||--o{ GROUP_MEMBERSHIP : joins
  GROUP ||--o{ GROUP_MEMBERSHIP : contains
  GROUP ||--o{ GROUP_SCHEDULE_RULE : repeats
  GROUP ||--o{ TRAINING_SESSION : schedules
  SCHEDULE_PUBLICATION ||--o{ TRAINING_SESSION : publishes
  USER ||--o{ RESERVATION : books
  TRAINING_SESSION ||--o{ RESERVATION : receives
  USER ||--o{ ABSENCE : reports
  TRAINING_SESSION ||--o{ ABSENCE : has
  USER ||--o{ PAYMENT : makes
  USER ||--o{ BALANCE_ENTRY : accounts
```

## Important constraints to validate in implementation design

- A trainee's access to group/session/profile/payment data is based on server-side user and membership records, not UI filters.
- Group membership history must make it possible to distinguish an own-group booking from an outside-group booking at the time of reservation.
- Booking/cancellation and capacity checks must be atomic so concurrent requests cannot violate outside-group capacity. Own-group over-capacity is a narrow, explicit exception.
- Absence cutoff uses the session start instant and a documented timezone; test exactly 16 hours before, just inside, and just outside the boundary.
- Every balance-affecting event has a stable source and effective time; publication changes the presentation/forecast according to approved rules without rewriting historical payments.
- Health information is not included in the initial profile model by default. If approved later, model purpose/access/retention and deletion explicitly.
- Define whether coach manual adjustments need a reason, confirmation, and audit actor; proposed default is always require reason and preserve immutable history.

## Decisions needed before schema implementation

1. Enrollment: invitation-only versus self-enrollment; initial required profile fields; behavior for an identity with no active local account.
2. Coach/admin bootstrap and role changes.
3. Exact group price/currency semantics and historical price snapshots.
4. Session duration/location/timezone, holidays/exceptions, and month publication/revision rules.
5. Outside-group capacity and reservation opening/closing/cancellation rules.
6. Whether make-up entitlement is recorded explicitly or derived, and expiration/consumption order.
7. Financial ledger sign conventions, charge calculation, balance forecast, adjustments, corrections, and payment reconciliation against dated scenarios.
8. Vacation policy and any health-data collection/retention policy.
