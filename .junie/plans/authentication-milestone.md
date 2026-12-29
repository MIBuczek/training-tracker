> **Historical planning artifact — superseded.** Its coach/trainee roles, group-scoped invitations, and proposed schema work do not describe the approved product scope. Use [`docs/product-overview.md`](../../docs/product-overview.md), its detailed specifications, and the Authentication GitHub milestone as current references.

# Requirements

### Goal

Agree a durable first version of the application user/profile data model before implementing User Module workflows, grounded in the updated handoff and current mock screens.

### Scope

- Separate authentication/account identity, editable user profile, training-group membership, and financial records rather than treating all visible data as fields on one `User` row.
- Preserve server-owned coach/trainee roles and stable external identity mapping from the existing authentication architecture.
- Capture the agreed registration/profile questions while excluding measurements and deferring health/injury collection until privacy and access requirements are approved.
- Define the related GitHub issue sequence; this plan proposes issue content but does not create or update GitHub issues.

### Acceptance Criteria

- The proposed entities, responsibilities, key fields, cardinalities, and lifecycle rules are explicit enough to review before schema migration.
- Existing mock UI data maps to the model without storing group membership, payment status, or calculated balance as duplicated user attributes.
- Unresolved policy decisions—especially enrollment, coach assignment, health data, and account deletion/retention—are identified rather than silently assumed.

# Technical Design

### Current Implementation

- `apps/api/prisma/schema.prisma` currently has only `User(id, email, name, role, createdAt, updatedAt)`; email is unique and role defaults to `TRAINEE`. There are no profile, group, membership, invitation, or payment entities.
- `apps/web/src/mocks/data/mock-data.ts` supplies fictional groups and members with names, initials, group/status, balance, and payment display values. `apps/web/src/mocks/views/mock-views.tsx` shows a profile with email/phone, open-ended goal, past training, outside activity, and a health/injury section.
- The handoff says the trainee profile is created at first registration, registration questions should be open-ended, body measurements are deferred, and the coach needs profile access. It flags health information as sensitive and requires purpose, access, retention, and user information to be designed before production collection.
- Group membership is meaningful and potentially many-to-many: the brief describes bookings in other groups and distinguishes a trainee’s own group from external bookings. Payment/balance is a separate domain and has previously had correctness regressions.

### Proposed Data Model

- `User` is the account/lifecycle root: UUID id, display name, optional unique normalized email, optional phone in normalized E.164 form, server-managed role (`COACH`/`TRAINEE`), lifecycle state (`INVITED`/`ACTIVE`/`DISABLED`), and timestamps. Do not use phone/email as the stable external identity key.
- `ExternalIdentity` belongs to `User` and stores `issuer` + `subject` as a unique pair, provider metadata, and creation time. This supports stable Entra-brokered identity mapping and later multiple linked providers without silently joining accounts by matching email. Keep token material out of this table.
- `TraineeProfile` is an optional one-to-one profile created with a trainee account. Store open-ended `trainingGoal`, `trainingHistory`, and `otherActivity` text as nullable fields, with timestamps. Do not add weight, height, circumference, or a forced experience-level enum in this initial model.
- `GroupMembership` links trainee `User` to a training `Group`, with membership status and joined/ended timestamps; enforce one current membership per user/group as appropriate. Do not assume one group per trainee because cross-group make-up bookings and reservations are in scope. Group configuration itself belongs to the Group entity, not User.
- `Invitation` is a separate, expiring, single-use enrollment record scoped to a group and intended invitee contact; store only a hashed token, inviter, status, expiry, and redemption relation. Do not treat an invited person as authenticated merely because the coach entered their name/phone.
- Payment confirmations, ledger entries, and computed balances must be separate entities/services linked to the user (and relevant period/group), not mutable `User.balance` or `User.paymentStatus` columns. The mock balance/payment labels are projections for display, not source-of-truth profile fields.
- Leave health/injury information out of the initial schema. If later approved, isolate it in a separately authorized profile extension with explicit consent/purpose and retention policy rather than placing it in general profile JSON.

### Key Decisions and Open Policy

- Keep global account role separate from group membership; role is assigned by trusted server/admin workflow, never by profile input.
- Treat registration questions as optional open text unless product approval makes any field required; create the profile record at trainee enrollment but allow incomplete answers.
- Decide before migration whether coach accounts can also be trainees, whether a user may join multiple active groups, and what email changes or duplicate verified emails mean. The proposed relations allow multiple group memberships and avoid email-based identity merging.
- Decide invitation expiry/revocation, invited-account activation, and account disable/deletion/retention policy before enabling real enrollment.
- Reconcile this proposal with ADR 0010’s identity-linking and fail-closed requirements; do not change the auth architecture or PostgREST boundary as part of this data-model milestone.

### Risks

- Storing health/injury answers without a clear lawful purpose, access boundary, and retention process creates sensitive-data exposure; exclude it until separately designed.
- Modeling group/payment display values directly on `User` would make multi-group and financial history inconsistent; use relations and authoritative payment records.
- Existing `User.email @unique` behavior needs an explicit migration policy for nullable/changed emails and legacy records; keep migrations additive and test duplicate/link cases.

# Testing

### Validation Approach

- Validate Prisma schema and generate the client; verify relation optionality, unique issuer/subject identity, and indexes for user lookup and active group membership.
- Add API Jest tests for profile creation/defaults, multiple memberships, safe identity mapping, invite expiry/redemption uniqueness, and rejection of implicit email-based account merging as implementation proceeds.
- Test migration against an isolated disposable PostgreSQL database when available; verify existing User rows survive and receive a safe lifecycle/default profile state.
- Use unit tests for domain projections to ensure UI balance/payment badges are derived from financial records rather than duplicated user columns.

# Delivery Steps

### Step 1: Confirm the user/account and enrollment contract

The agreed account fields, lifecycle, identity mapping, and profile-on-registration behavior are documented before schema work begins.

- Review the proposed `User`, `ExternalIdentity`, and `TraineeProfile` responsibilities against ADR 0010 and the current Entra flow.
- Decide coach/trainee dual-role behavior, email uniqueness/change policy, invitation lifecycle, and whether trainee answers are optional.
- Keep coach role assignment and account disable/deletion rules explicit; do not let self-registration select privileged roles.

### Step 2: Define group membership and invitation relationships

The model supports coach-invited trainees and membership in the groups needed by training and make-up flows.

- Specify `GroupMembership` status/history and the allowed number of active group memberships per trainee.
- Specify group-scoped invite contact, hashed single-use token, expiry, revocation, and redemption behavior.
- Confirm membership is distinct from a session booking or cross-group reservation.

### Step 3: Approve profile scope and sensitive-data boundary

The initial trainee profile stores only approved open-ended onboarding answers and excludes unapproved sensitive measurements/health fields.

- Include goal, previous training, and activity outside sessions as nullable text fields.
- Exclude body measurements and do not require a fixed experience-level choice.
- Defer injuries/health information until purpose, consent/legal basis, coach access, retention, and deletion are approved.

### Step 4: Implement and validate the Prisma data model

The approved account/profile/membership schema is migrated safely and covered by focused data-layer tests.

- Extend `apps/api/prisma/schema.prisma` with account lifecycle, external identity, trainee profile, group membership, and invitation models as approved.
- Add an additive migration that preserves existing users and handles nullable/unique email behavior safely.
- Generate Prisma client and add Jest coverage for identity uniqueness, enrollment/profile defaults, membership constraints, and invitation redemption.

### Related GitHub issue candidates

- **User Module #1 — Define account and trainee-profile contract:** fields, lifecycle, identity mapping, open-ended onboarding answers, and unresolved enrollment policies.
- **User Module #2 — Model group membership and coach invitations:** group-scoped invitations and membership rules, distinct from bookings.
- **User Module #3 — Implement Prisma user/profile schema and migration:** approved schema, safe existing-user migration, generated client, and focused tests.
- **Follow-up, not part of initial user profile:** define restricted health-data handling; connect financial ledger/payment records without putting balances on `User`.
