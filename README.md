# Training Tracker

A training tracker for planning, logging, and reviewing workouts.

## Workspace

This repository is an Nx monorepo using Node.js 24, Yarn 1, and TypeScript. Applications live in `apps/` and reusable code lives in `libs/`.

### Prerequisites

- Node.js `24.x` (see `.nvmrc`)
- Yarn `1.22.22`

### Getting started

```bash
yarn install
yarn nx show projects
yarn nx serve api
```

The API starter is available at `http://localhost:3000`.

### Common commands

```bash
yarn nx build api
yarn nx build shared-types
yarn nx run-many --target=build --all
yarn nx graph
```

Nx caches build outputs and builds project dependencies before their consumers.
