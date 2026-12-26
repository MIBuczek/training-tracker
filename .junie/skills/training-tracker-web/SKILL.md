---
name: training-tracker-web
description: Use when implementing or reviewing the Training Tracker React/Vite PWA, its mobile-first UI, Tailwind/shadcn components, or web tests.
---

# Training Tracker web app

Use this skill for changes in `apps/web/`, including the PWA shell, React components, styling, and web tests.

## Before changing code

- Read the applicable repository instructions and inspect the relevant app files and Nx targets. `AGENT.md` and `README.md` describe the current architecture and commands.
- Keep changes within the web app unless a shared API/type change is required. Preserve the existing React + TypeScript + Vite + Nx setup.
- Use Tailwind CSS v4 and the configured shadcn/ui copy-in pattern; inspect nearby components before adding dependencies or introducing a competing styling system.

## Implementation expectations

- Design mobile-first, with responsive layouts, semantic HTML, keyboard support, accessible names, visible focus, and comfortable touch targets.
- Keep UI state and presentation separate from authoritative booking, payment, and permission decisions. The client must not be the source of truth for consequential operations.
- Treat booking and balance actions as online-first. Do not introduce offline mutation queues or background sync without an explicit conflict, authorization, and stale-data design.
- Preserve PWA configuration in `apps/web/vite.config.mts`, `apps/web/index.html`, and `apps/web/public/`. Validate service-worker/cache changes against update behavior; do not cache private or mutable user data as public app-shell assets.
- Do not assume the API client/base URL or training workflows exist; check current code before integrating them.

## Validation

- For component behavior changes, add/update focused Vitest tests alongside source using the existing `*.spec.tsx` or `*.test.tsx` convention and Testing Library patterns.
- For key browser workflows, add/update Cypress tests under `apps/web/e2e/e2e/`.
- Aim for near-100% unit coverage of app-owned behavior, including branches and failure cases, without testing generated/framework code just to increase a metric. E2E coverage means covering critical user workflows and important outcomes, not achieving 100% source-line coverage. Coverage reporting is not currently configured, so do not report an unmeasured percentage.
- Run the narrow relevant target, typically `yarn nx test web` and/or `yarn nx e2e web`; use `yarn nx typecheck web` and `yarn nx build web` when the change affects types or production bundling.
- Report checks that could not be run and the reason. Do not claim browser install behavior was verified unless tested in the relevant browser/device.
