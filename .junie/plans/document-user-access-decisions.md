---
sessionId: session-261226-170600-1w6x
---

# Requirements

### Decisions to preserve

- The product has exactly one role per account: `ADMIN` or `USER`.
- User accounts, invitations, groups, schedules, package behavior, individual programs, and notifications follow the approved scope in `docs/product-overview.md` and the detailed requirements.
- Keep unresolved authorization boundaries and legal retention periods explicitly deferred.

### Scope boundary

- Resolve specification contradictions and mark secondary artifacts as non-authoritative; do not implement application behavior, Prisma schema, migrations, or infrastructure.
- Keep `docs/product-overview.md` as the maintained product reference and ensure detailed docs and planning artifacts point to it.

# Technical Design

### Current state

- Core product documents reflect the approved `ADMIN`/`USER` scope, but review found a conflicting group-owner requirement, no canonical account lifecycle, and ambiguity about group membership during invitation.
- The permission matrix is deferred, but the checklist should not imply that detailed permissions are fully settled.
- Older plans, the starter Prisma schema, and mock UI use legacy role terminology; they must be clearly marked as non-authoritative rather than silently treated as current scope.
- The detailed requirements reference a handoff file not present in the repository, and the overview/data-model ER diagrams should agree.

### Proposed documentation changes

- Remove or define the unsupported group-owner requirement; specify canonical account states and transitions; state that invitation acceptance does not assign group membership.
- Keep the exact `ADMIN`/`USER` permission matrix explicitly deferred and correctly represented in the approval checklist.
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
