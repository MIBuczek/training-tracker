---
sessionId: session-261226-170600-1w6x
---

> **Historical planning artifact — superseded.** Its trainer role, old package/payment assumptions, and unresolved schedule rules are not current scope. Use [`docs/product-overview.md`](../../docs/product-overview.md) and its linked specifications as the current reference.

# Requirements

### Decisions to record

- Training packages represent a defined count of sessions and may apply to group training, individual training, or both as specified by the offer/purchase.
- Package purchases are paid in full; no payment-provider integration is in scope. An authorized admin or trainer manually records the package purchase/assignment and that payment was received.
- A trainee who cancels less than 16 hours before a class (or does not cancel) remains liable for that class. Preserve the 16-hour cutoff; the exact package-session or balance effect remains open until specified.
- A trainer may cancel all sessions for a day; affected users must receive a notification containing cancellation and rescheduling information.
- The product owner does not require an audit trail or reason for financial corrections. Do not present reason-required, append-only correction history as an approved requirement.

### Scope

Update finance/package requirements and proposed model documentation, open-question checklist, and related GitHub issues #14 and #25. Keep monthly balance formulas, specific cancellation/package accounting behavior, and unrelated policies open where the answers do not specify them. Do not change application code, Prisma schema, or migrations.

# Technical Design

### Current implementation and references

- `docs/specs/open-requirements-questions.md` sections 4–5 cover financial calculations, payments, package purchase/consumption, cancellation, refunds, and audit decisions.
- `docs/specs/training-management-requirements.md` currently assumes cash/BLIK transactions, reasoned balance adjustments, and audited package corrections.
- `docs/specs/user-and-domain-data-model.md` proposes `Payment`, `TrainingPackageOffer`, `TraineePackagePurchase`, `PackageSessionRedemption`, and `BalanceEntry`; it currently assumes reasoned correction history and cash/BLIK methods.
- GitHub issue #14 covers payment recording/balance views; issue #25 covers packages, purchases, profile visibility, and consumption. Their current acceptance criteria conflict with the new decisions.
- This is specification and issue alignment only; no payment service, runtime behavior, or database changes are requested.

### Proposed alignment

- Specify a counted package applicable to group training, individual training, or both; retain exact eligibility rules as open if not supplied.
- Specify full payment and manual confirmation by an authorized admin/trainer, with no external payment-provider integration.
- State the 16-hour late-cancellation/no-cancellation liability, but leave whether it consumes a package session, creates a charge, or is handled another way open.
- Document trainer whole-day cancellation and required notification with cancellation/rescheduling information. Keep channel, recipients, delivery behavior, and booking/package effects open where unspecified.
- Remove mandatory audit/reason assertions for corrections. Keep unresolved minimum recordkeeping, monthly calculations, pricing/discounts, refunds, expiry, rounding, and correction permissions explicitly open.

# Validation

### Checks

- Verify the requirements, model proposal, open questions, and issues #14/#25 agree on full payment, manual confirmation, package scope, 16-hour liability, trainer cancellation notification, and no required audit trail.
- Keep the 16-hour rule's package/balance effect, monthly calculations, refunds, pricing, expiry, and correction details open rather than inventing policy.
- Confirm payment-provider integration, app behavior, schema, and migrations remain out of scope.
- Run Markdown formatting and `git diff --check` for changed documents.

# Delivery Steps

### Step 1: Record payment, package, and cancellation decisions

The requirements and open-question checklist distinguish supplied finance decisions from policies that remain unapproved.

- Update `docs/specs/open-requirements-questions.md` sections 4–5 to mark full payment, manual admin/trainer confirmation, no payment-provider integration, group/individual package applicability, and 16-hour late-cancellation liability as decided.
- Record that a trainer may cancel all sessions in a day and affected users must receive cancellation and rescheduling information.
- Keep monthly calculations, refunds, package expiry/eligibility, notification details, and the accounting effect of late cancellation visibly open.
- Replace the assumption that every financial correction requires a reason/audit trail with the user's stated preference that no such trail is required.

### Step 2: Align finance and package data-model proposals

The conceptual payment and package model reflects manual full-payment confirmation without inventing implementation details.

- Update `docs/specs/training-management-requirements.md` to describe package purchases as paid in full and manually recorded by an authorized admin/trainer, with no integrated payment service.
- Update `docs/specs/user-and-domain-data-model.md` to remove cash/BLIK as fixed launch methods and mandatory reasoned append-only correction language; retain unresolved data fields and correction policy as open decisions.
- Specify packages as a quantity of sessions applicable to group training, individual training, or both; do not infer package consumption or balance treatment from the 16-hour rule.
- Keep schema and application files unchanged.

### Step 3: Update related GitHub issues and validate consistency

Issues #14 and #25 match the revised scope and preserve unresolved finance policies.

- Update issue #14 for full-payment manual confirmation by admin/trainer, no payment-provider integration, no required audit trail, and unresolved monthly calculation/refund/correction details.
- Update issue #25 for counted group/individual packages, paid-in-full manual recording, 16-hour liability, and whole-day trainer cancellation notifications with rescheduling information; keep entitlement/balance effects open.
- Cross-check issues #14/#25 against the specification documents, then run Markdown formatting and `git diff --check`.
