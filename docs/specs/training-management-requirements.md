# Training management product requirements

**Status:** Draft for review  
**Source:** `handoff-bardzo-ludzki-trener 2.md`  
**Scope:** Product behavior and acceptance constraints; this document does not authorize implementation or change financial rules.

## Product goal

Provide a mobile-first web app for a coach and trainees to manage small recurring training groups, a published schedule, absences, make-up sessions, extra reservations, trainee profiles, and payments. The schedule changes infrequently. Daily attendance-taking is explicitly not a product requirement.

## Roles and primary journeys

- **Coach:** reviews today's sessions and capacity; opens a group to see participants and payment state; opens a participant profile; adds participants; manages group/schedule details; drafts and explicitly publishes a future month; confirms payments (cash or BLIK) and can make a manual balance adjustment with a recorded reason.
- **Trainee:** views their own group's schedule and clearly marked planned absences; reports an absence; sees eligible make-up/extra sessions in other groups; books or cancels according to the rules; views their profile and an itemized explanation of their balance.
- A coach's dashboard is organized around today's schedule and group-level payment status, not a global finance roll-up.

## Initial group examples

These are seed/reference examples, not hard-coded product rules:

| Group          | Recurring schedule   |  Price | Standard capacity | Make-up allowed |
| -------------- | -------------------- | -----: | ----------------: | --------------- |
| Leśne Melepety | Tue/Thu 18:20        |    TBD |               TBD | Configurable    |
| Fit Matki      | Mon/Wed 18:15        |    TBD |               TBD | Configurable    |
| Stokrotki      | Mon 19:20, Wed 19:15 |    TBD |               TBD | Configurable    |
| Forma          | Tue 19:20, Thu 19:30 |    TBD |               TBD | Configurable    |
| Motylki        | Mon/Wed 17:10        | 60 PLN |                 4 | Configurable    |
| Testosteron    | Tue/Thu 17:20        | 60 PLN |                 4 | No              |

Each group has a configurable color and make-up policy. Group participant lists and the add-participant action take priority in the group view; group configuration is a secondary action. Show “Invite to group” only after the coach chooses “Add participant”. SMS/WhatsApp invitation links are desired, but delivery/provider details require separate implementation planning.

## Schedule, attendance, absence, and reservation rules

- A generated future month is a coach-owned draft until explicitly published. Draft edits must remain possible; never publish automatically.
- Trainees can see the next month only after publication. Reservation availability follows the agreed month-start rule; its exact date/time and timezone must be confirmed before implementation.
- A missed session without a timely reported absence counts as attended/chargeable, including a make-up session.
- A regular absence must be reported at least 16 hours before the session.
- A trainee may report absence from an extra paid session inside the 16-hour window, but must be warned that the fee is forfeited.
- A trainee with make-up sessions owed cannot book an extra paid session.
- A trainee in a flexible group can see bookable sessions in their own group. The separate Reservations view excludes their own group and lists eligible other groups, with month navigation, day filtering, an all-dates reset, group filters/colors, and session counts.
- Testosteron does not accept make-up bookings. A trainee must be able to cancel a make-up/extra booking when its applicable policy permits; this specifically guards against the previously reported inability to cancel an outside-group booking.
- Standard capacity is 4 or 6 in the reference examples. A member of the session's own group may exceed standard capacity when booking that group's own session. This exception must not remove or increase capacity for outside-group reservations. Define and test the exact outside-group admission rule before implementation.
- No daily attendance workflow is to be introduced without renewed approval.

## Finance requirements — preserve pending audit

Do not redesign or modify the calculation engine until its current behavior has been mapped and scenario tests have been agreed. No financial rule may be changed without approval and regression tests.

- Initially forecast the next month's balance from the current month's state; do not show the full next-month charge before that schedule is published.
- Example: two absences reduced the current payment by two sessions; making up one later produces a next-month forecast of **−40 PLN**.
- Once the next month is published, show the current month's debt/credit and the next month's charge separately (example: 320 PLN February + 40 PLN January debt = 360 PLN due).
- Make-up attendance can increase the balance; a subsequent eligible absence must still be able to reduce the next month's payment.
- The coach can manually adjust a trainee balance. Each adjustment must be attributable and explained in the eventual audit design; exact adjustment semantics need approval.
- Payment confirmation records method: cash or BLIK.
- Coach sees payment status by group and participant. A trainee profile shows bookings, absences, make-ups, balance, and the events/calculation explaining it.
- A planned absence is visually unambiguous in the trainee calendar.
- Use dated, ordered scenarios for calculation tests, including when a payment occurred relative to publication and booking/absence events.

## Profile and privacy requirements

- A trainee profile is established during first registration, but enrollment and required-field policy must be decided before enabling self-service enrollment.
- Registration questions are open-ended. Ask what the trainee has trained/done before; do not use a beginner/intermediate/advanced selector.
- Do not collect weight, height, or body measurements during initial registration; measurements are a possible future feature.
- The coach can view the trainee profile.
- Injury/health information may be sensitive personal data. Before collecting it in production, define purpose, lawful basis, minimization, access, retention/deletion, and user-facing notice. Do not treat legal/privacy review as already complete.

## UI and calendar

- Mobile-first, responsive, clear, low-clutter interface; support a user-selectable light/dark theme.
- Group colors are distinct and consistently applied.
- Coach and trainee schedule use one month-at-a-time calendar with month navigation, not two stacked month calendars.
- Trainee Reservations also uses one navigable calendar; selecting a day filters sessions, and a clear action restores all eligible sessions.
- Coach's next month is a draft with explicit publish action; trainee visibility follows publication.

## Explicitly unresolved

Do not infer vacation behavior. Before implementation decide whether a vacation has a date range, creates absences automatically, affects charges/balance, or requires coach approval. Also resolve: recurring schedule exceptions/timezone, outside-group capacity, booking window start, price source/versioning, enrollment/required profile fields, manual adjustment approval/audit, and health-data lifecycle.

## Quality and regression expectations

- Every behavior is backed by domain-level tests with explicit timestamps and boundary cases, especially the 16-hour cutoff, published/unpublished month boundaries, group membership/capacity, booking cancellation, and balance transitions.
- Verify persisted data across refreshes and multiple accounts; mocked/local browser state alone is not proof of persistence, backend correctness, or concurrency safety.
- Regression coverage includes absence, make-up, outside-group reservation/cancellation, capacity, publication, manual balance adjustment, and cash/BLIK recording.
- Validate mobile and desktop layouts. Distinguish unit/integration/E2E results from manual tenant/database or simulated-state checks; do not claim unrun coverage.

## Delivery order

1. Review the current app and define the domain model and unresolved policy decisions.
2. Audit/map existing balance, absence, make-up, and reservation behavior; write scenario tests before changing financial calculations.
3. Implement data and policy foundations, then coach and trainee workflows.
4. Verify persistence, permissions, concurrent capacity behavior, responsive UX, and regression scenarios.
