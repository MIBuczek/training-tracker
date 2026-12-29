# Training management backlog map

**Status:** Planning only; no implementation is authorized by this document.
The GitHub issues linked from this document are planning work items; they must follow the approved scope in `product-overview.md` and the detailed requirements. The proposed data model is conceptual; the Prisma schema remains provisional.

## GitHub issue breakdown

1. [Define safe `ADMIN`/`USER` role assignment and administration (#5)](https://github.com/MIBuczek/training-tracker/issues/5) — role assigned at account creation; emergency operator recovery is the only post-creation change.
2. [Approve training domain model and product policy decisions (#16)](https://github.com/MIBuczek/training-tracker/issues/16) — maintain the decision record; fine-grained rules and legal retention durations remain open/deferred.
3. [Define the user, profile, and identity data model (#24)](https://github.com/MIBuczek/training-tracker/issues/24) — account/profile permissions, invitation lifecycle, preferences, and consent-limited sensitive notes.
4. [Define group, membership, and schedule data model (#23)](https://github.com/MIBuczek/training-tracker/issues/23) — capacity 3–8, membership lifecycle, `Europe/Warsaw`, Polish holidays, recurrence, and dated sessions.
5. [Define user, profile, group and membership data model (#11)](https://github.com/MIBuczek/training-tracker/issues/11) — conceptual model aligned to approved product scope, not schema implementation.
6. [Implement group configuration and membership lifecycle (#20)](https://github.com/MIBuczek/training-tracker/issues/20) — admin-assigned memberships, pause/stop request status/withdrawal, group visibility, per-pause reservation choice, and capacity safeguards.
7. [Implement recurring schedules and monthly publication (#13)](https://github.com/MIBuczek/training-tracker/issues/13) — future-session updates, admin publication, holiday skips, closures, cancellation notifications.
8. [Implement absence reporting and package restoration rules (#17)](https://github.com/MIBuczek/training-tracker/issues/17) — user-managed absence reports, private absence status, inclusive 16-hour cutoff, and package restoration; no separate make-up credits.
9. [Implement automatic reservations and cancellation (#22)](https://github.com/MIBuczek/training-tracker/issues/22) — automatic group reservations, admin package allocation, uncovered-session alert, no user booking/waitlist.
10. [Replace monthly balance assumptions with package-only finance scope (#21)](https://github.com/MIBuczek/training-tracker/issues/21) — scenario coverage for package purchase, allocation, expiry, cancellation, and correction; no monthly debt/balance.
11. [Align payment records and finance views with package purchase confirmation (#14)](https://github.com/MIBuczek/training-tracker/issues/14) — full-payment confirmation stored on purchase; no separate payment ledger or methods.
12. [Add training packages with discounted pricing and user-profile tracking (#25)](https://github.com/MIBuczek/training-tracker/issues/25) — offer snapshots, admin allocation, six-month expiry, scope, restoration/consumption, and no refund/transfer/extension workflow.
13. [Define user profile fields and sensitive-data lifecycle (#19)](https://github.com/MIBuczek/training-tracker/issues/19) — editable fields/preferences, optional history, admin-only consented notes, retention deferral.
14. [Build mobile-first administrator and user workflows (#18)](https://github.com/MIBuczek/training-tracker/issues/18) — group/calendar views, automatic reservations, absence reporting, package/profile display, localization/theme.
15. [Decide vacation policy before scoping vacation features (#12)](https://github.com/MIBuczek/training-tracker/issues/12) — record that user vacation requests are out of launch scope; admin closures remain supported.
16. [Verify persisted multi-user workflows and cross-feature regressions (#15)](https://github.com/MIBuczek/training-tracker/issues/15) — verify approved behavior after implementation exists; no implementation is authorized here.
17. [Implement invitation-based user onboarding (#26)](https://github.com/MIBuczek/training-tracker/issues/26) — pending user creation, email delivery, manual WhatsApp sharing, seven-day token lifecycle, exact verified-email acceptance.

## Sequencing and boundaries

- Issues #16, #11, #23, and #24 are design/policy work; resolve them before schema or migration approval.
- Issues #20, #13, #17, #22, #19, and #26 own their respective domain workflows; UI issue #18 must not present mocks as persisted behavior.
- Issue #14 coordinates package purchase confirmation with #21 and #25; do not reintroduce monthly balances, debt, payment methods, or a separate payment ledger.
- Package scope #25 coordinates with #14 and #18; purchase confirmation, reservation, consumption, and correction are distinct events.
- Issue #15 verifies end-to-end behavior only after implementation is separately authorized and the relevant features exist.
- Issue #12 records vacation requests as out of launch scope; custom service closure dates remain in schedule work.
- Authentication is tracked separately in the existing Entra milestone. Do not duplicate its sign-in/token work here; consume the authenticated local user contract.
- Design-issue consolidation: #11 (combined user/profile/group/membership model) is superseded by #24 (user/profile/identity) and #23 (group/membership/schedule); #19 is the profile-fields/sensitive-data detail within #24's scope. Do not run #11, #23, and #24 as independent parallel designs.
