---
sessionId: session-261226-170600-1w6x
---

# Requirements

### Decisions to preserve

- The product has exactly one role per account: `ADMIN` or `USER`.
- User accounts, invitations, groups, schedules, package behavior, individual programs, and notifications follow the approved scope in `docs/product-overview.md` and the detailed requirements.
- Record the newly decided user-facing `ADMIN`/`USER` permissions and recovery exception; keep fine-grained implementation details and legal retention durations explicitly deferred.

### Scope boundary

- Resolve specification contradictions and mark secondary artifacts as non-authoritative; do not implement application behavior, Prisma schema, migrations, or infrastructure.
- Keep `docs/product-overview.md` as the maintained product reference and ensure detailed docs and planning artifacts point to it.

# Technical Design

### Current state

- Core product documents reflect the approved `ADMIN`/`USER` scope, but review found a conflicting group-owner requirement, no canonical account lifecycle, and ambiguity about group membership during invitation.
- User-facing visibility and self-service boundaries are being settled incrementally; enforcement details and legal retention durations remain deferred.
- Older plans, the starter Prisma schema, and mock UI use legacy role terminology; they must be clearly marked as non-authoritative rather than silently treated as current scope.
- The detailed requirements reference a handoff file not present in the repository, and the overview/data-model ER diagrams should agree.

### Proposed documentation changes

- Remove or define the unsupported group-owner requirement; specify canonical account states and transitions; state that invitation acceptance does not assign group membership.
- Distinguish decided user-facing permissions from any remaining authorization implementation details in the approval checklist.
- Reconcile diagrams and source references; label old plans, Prisma starter, and mock UI as illustrative/non-authoritative without changing application behavior or schema.

# Validation

### Documentation validation

- Check role names, account lifecycle, permissions status, invitation/membership separation, group ownership, and diagram/reference consistency.
- Ensure secondary artifacts are clearly non-authoritative and no schema or runtime behavior is changed.
- Run Prettier checks on changed Markdown and `git diff --check`; do not run database generation/migrations or application tests.

# Delivery Steps

### ✓ Step 1: Resolve specification policy contradictions

The authoritative documents state one consistent policy for group ownership, account lifecycle, invitations, and permission status.

- Decide by existing approved scope: remove the unsupported group-owner line; define the lifecycle states and transitions already implied by the requirements; state group assignment is a separate admin action, not part of invitation acceptance.
- Mark detailed resource-level permissions as deferred consistently, including the approval checklist.
- Update the relevant authoritative documents only; do not invent additional policy.

### ✓ Step 2: Mark secondary artifacts and repair references

Older artifacts remain available for history/prototyping but cannot be mistaken for approved requirements.

- Add superseded/non-authoritative notices to stale `.junie/plans` artifacts while preserving their contents.
- Label the current Prisma schema as provisional starter and mock views as illustrative prototypes; do not modify schema or behavior.
- Remove or replace the nonexistent handoff source reference and align the two conceptual ER diagrams.

### ✓ Step 3: Validate documentation consistency

The primary documents and secondary-artifact notices agree with the approved scope.

- Cross-check the overview, requirements, questions, model, issue map, relevant plans, Prisma schema comment, and mock UI labels/notes.
- Run Prettier on changed Markdown and `git diff --check`; confirm no runtime/schema implementation files were changed.

### ✓ Step 4: Record newly resolved authorization and operational decisions

The decisions collected during the blocker review are reflected in the authoritative product documents and directly related GitHub issues.

- Record user/group visibility, global administrator scope, last-admin protection, consent-withdrawal handling, and program/package visibility.
- Record deactivated-account reactivation and membership behavior, operator recovery, auth configuration delivery, notification operations, and pause-reservation handling.
- Keep legal retention periods deferred; do not change runtime behavior, Prisma schema, migrations, or infrastructure.

### ✓ Step 5: Validate the updated references

Updated product documents and GitHub issue references agree with the decisions collected.

- Cross-check the product overview, detailed requirements, decision checklist, model, and relevant ADR/issue map.
- Verify directly related GitHub issue updates and run Prettier checks plus `git diff --check`.

### ✓ Step 6: Record the latest permission and recovery decisions

The product references and directly related issues capture the decisions collected in the latest blocker pass.

- Record role assignment only at account creation, additional admin invitations, admin-controlled email/deactivation, group visibility by membership state, absence privacy, membership request status/withdrawal, and training-history editing.
- Record the recovery-only role-change exception, recovery of matching suspended/deactivated identities, required audit fields, and retention approval as a tracked follow-up rather than a launch gate.
- Keep legal retention periods deferred; do not change runtime behavior, Prisma schema, migrations, or infrastructure.

### ✓ Step 7: Validate the latest references

Updated product documents and directly related GitHub issues agree with the latest decisions.

- Cross-check the overview, requirements, questions, model, and relevant issue map/ADR references.
- Verify directly related GitHub issue updates and run Prettier checks plus `git diff --check`.
