---
sessionId: session-261226-170600-1w6x
---

# Requirements

### Decisions to record
- Define three roles: `ADMIN`, `TRAINER`, and `USER`; one person may hold multiple roles. An administrator may assign roles, including `ADMIN`.
- Admin-created accounts begin pending. A valid invitation is accepted and the account activated after the invitee's first successful sign-in; preserve the requirement that the invitation is intended for that identity.
- A `USER` may have memberships in multiple groups and may also receive an individual training plan. A `TRAINER` may manage multiple groups.
- Administrators may edit user accounts and delete accounts. Administrators and trainers may suspend accounts. No user data-export feature is required.
- Record that an individual plan may include both a trainer-managed exercise/goal program and individually scheduled sessions; do not infer booking, billing, attendance, or package behavior for those sessions until separately specified.

### Scope boundary
- Update the requirements-question and proposed data-model documents only. Do not modify application behavior, Prisma schema, migrations, or create a database.
- Explicitly retain unresolved lifecycle details—such as deletion with retained financial/history records and exact role/permission boundaries—for policy decisions rather than inventing rules.

# Technical Design

### Current state
- `docs/specs/open-requirements-questions.md` still lists roles, multi-group membership, suspension/deletion, and export as open questions.
- `docs/specs/user-and-domain-data-model.md` proposes a `User.role` field and group membership records, but does not model multiple roles or an individual training plan.
- `apps/api/prisma/schema.prisma` is a provisional starter with a single `UserRole` enum (`COACH`, `TRAINEE`) and singular `role` field. The request is documentation-first, so this schema remains unchanged.

### Proposed documentation changes
- Mark the newly answered user/access questions as decided in `docs/specs/open-requirements-questions.md`; preserve distinct open questions only where the answer does not define policy.
- Update `docs/specs/user-and-domain-data-model.md` to replace the singular-role assumption with a proposed multi-role assignment relationship, retain time-bounded group memberships, and add conceptual entities for an individual training program and direct scheduled sessions.
- Document the account lifecycle (`PENDING_INVITATION` → active after first successful login; suspended accounts cannot access protected features) and actor responsibilities without assuming deletion/purge semantics.
- Align any relevant product-requirement text and approval checklist so the documents remain consistent and clearly marked proposed/decided.

# Validation

### Documentation validation
- Check that role names, multi-role assignment, invitation activation, group membership, individual plans, account actions, and export scope agree across the specification documents.
- Ensure proposed entities and relationships do not silently define billing, booking, attendance, or retention policy for individual sessions.
- Run Prettier checks on changed Markdown and `git diff --check`; do not run database generation/migrations or application tests because implementation is out of scope.

# Delivery Steps

###   Step 1: Record decided user and access policies
The open user/access questions distinguish approved answers from remaining policy decisions.
- Update `docs/specs/open-requirements-questions.md` with `ADMIN`, `TRAINER`, and `USER`, multiple roles per person, who may assign roles, invitation activation on first successful sign-in, multi-group membership, individual-plan availability, account editing/suspension/deletion permissions, and no export feature.
- Keep unresolved account-retention/deletion consequences and detailed permission boundaries visibly open rather than making assumptions.
- Revise the approval checklist to reflect which user/access decisions are now settled.

###   Step 2: Align the proposed user and training model
The data-model proposal represents multi-role users and individual training without changing runtime schema.
- Update `docs/specs/user-and-domain-data-model.md` to propose role assignments as a relation rather than a single enum field, and describe group memberships for users in multiple groups.
- Add conceptual individual-plan/program and direct-session entities to cover both exercise/goal programs and individually scheduled sessions.
- Document invitation-pending activation and suspension behavior, while leaving deletion retention and individual-session financial/booking semantics undecided.
- Keep `apps/api/prisma/schema.prisma` and migrations untouched; its current single-role starter shape remains provisional.

###   Step 3: Cross-check specification consistency
The user/access decisions are consistent across the relevant product documents and pass documentation validation.
- Update `docs/specs/training-management-requirements.md` only where necessary to reflect multi-group users, trainer-managed groups, and individual plans.
- Check references and terminology across the three specification files, ensuring no export workflow or automatic individual-session billing is implied.
- Run Prettier checks for changed Markdown and `git diff --check`.