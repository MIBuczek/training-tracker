# Training management backlog map

**Status:** Planning only; no implementation is authorized by this document.  
The GitHub issues linked from this document are the actionable work items. Product behavior is defined in `training-management-requirements.md`; the data proposal is in `user-and-domain-data-model.md`.

## GitHub issue breakdown

1. [Approve training domain model and product policy decisions (#16)](https://github.com/MIBuczek/training-tracker/issues/16) — approve policies before implementation.
2. [Define user, trainee profile, group and membership data model (#11)](https://github.com/MIBuczek/training-tracker/issues/11) — translate approved policies to a persistence/migration design.
3. [Implement groups, membership lifecycle and coach invitations (#20)](https://github.com/MIBuczek/training-tracker/issues/20) — group configuration, membership history, coach add/invite flow.
4. [Implement recurring schedules and explicit monthly publication (#13)](https://github.com/MIBuczek/training-tracker/issues/13) — schedule templates, generated occurrences, editable draft, explicit publication.
5. [Implement absence reporting and make-up eligibility rules (#17)](https://github.com/MIBuczek/training-tracker/issues/17) — 16-hour boundary, forfeiture warning, eligibility, entitlement lifecycle.
6. [Implement reservations, capacity rules and cancellation (#22)](https://github.com/MIBuczek/training-tracker/issues/22) — own-group capacity exception, outside-group limits, discovery, cancellation, concurrency.
7. [Audit balance calculations and approve dated scenario tests (#21)](https://github.com/MIBuczek/training-tracker/issues/21) — map current behavior and establish scenarios before changes.
8. [Implement payment recording and auditable balance views (#14)](https://github.com/MIBuczek/training-tracker/issues/14) — cash/BLIK, manual adjustments, itemized views after audit approval.
9. [Define trainee profile fields and sensitive-data lifecycle (#19)](https://github.com/MIBuczek/training-tracker/issues/19) — open-ended prompts, coach visibility, privacy policy; omit measurements initially.
10. [Build mobile-first coach and trainee training workflows (#18)](https://github.com/MIBuczek/training-tracker/issues/18) — dashboards, one-month calendars, group-first flow, absence markers, theme/accessibility.
11. [Decide vacation policy before scoping vacation features (#15)](https://github.com/MIBuczek/training-tracker/issues/15) — decision-only until policy is approved.
12. [Verify persisted multi-user workflows and cross-feature regressions (#12)](https://github.com/MIBuczek/training-tracker/issues/12) — persistence, access boundaries, concurrency, regression/E2E.

## Sequencing and boundaries

- Start with issues #16, #11, and #21 before schema migrations or financial code changes.
- Issues #20, #13, #17, #22, and #19 define domain behavior; UI issue #18 can prototype against mocks but must not be presented as persisted/production behavior.
- Issue #14 depends on approved financial scenarios from #21.
- Issue #12 verifies end-to-end behavior after the relevant features exist.
- Issue #15 is a decision-only item until vacation policy is approved.
- Authentication is tracked separately in the existing Entra milestone. Do not duplicate its sign-in/token work here; consume the authenticated local user contract.
