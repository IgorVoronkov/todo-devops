# Learning Progress

Log of DevOps learning on this project. It records completed modules, the current
step-by-step plan, and short summaries. We choose the next module in dialogue,
using this file as the starting point.

## Completed

### Docker and Docker Compose

**Status:** completed

**What was done:**

- Wrote Dockerfiles for `web` and `api`.
- `compose.yaml` runs `web`, `api`, and `db` (PostgreSQL 17).
- Configured the Compose network, `/api` proxying, database healthcheck, and a
  named volume.
- Schema and seed data are initialized from the SQL files in `db/`.

**What was learned:**

- Dockerfile, image, container.
- Service discovery by name inside the Compose network.
- Publishing ports to the host.
- Volumes and data persistence across restarts.
- Environment variables and `depends_on` with a healthcheck.

**Artifacts:** `web/Dockerfile`, `api/Dockerfile`, `compose.yaml`, `db/`.

## Current stage

### Module A: CI and code quality

**Status:** in progress
**Goal:** Set up a local quality gate (lint, format, tests, build), run it in
GitHub Actions on every change, and publish production images to GHCR.

**Decisions:**

- Two modules: A (CI) then B (CD), one session per plan step.
- ESLint + Prettier; minimal Vitest tests; no database in CI.
- Public GitHub repository; images in GHCR.
- TypeScript 7 stays the `tsc` compiler; `typescript` is aliased to
  `@typescript/typescript6` so tooling can use the 6.0 compiler API.

**Plan (one session per step):**

- [x] **Step 1: Lint and format.** Add ESLint flat config + `typescript-eslint`
  and Prettier to both packages; scripts `lint`, `format`, `format:check`; make
  existing code pass.
  - Check done: `typescript-eslint` 8.75 refuses TypeScript 7.0 because the
    native port has no compiler API. Working setup: `typescript` aliased to
    `@typescript/typescript6@^6.0.2` for tooling, `@typescript/native` aliased
    to `typescript@^7.0.2` for `tsc`. pnpm warns that `@typescript/native` is
    below 7.1; harmless.
  - Shared `.prettierrc.json` at the repo root, `.prettierignore` per package.
- [x] **Step 2: Minimal tests.** Refactor `api` into `app.ts` (exports the app)
  and `index.ts` (starts it); add `GET /api/health`. API tests with Vitest +
  supertest, no DB: health returns 200, empty task title returns 400. Web test
  with Vitest + Testing Library + jsdom, mocked `./api`: render and add a task.
  Add `test` scripts.
  - API tests get a dummy `DATABASE_URL` from `vitest.config.mts`; the `pg`
    pool never connects. Tests live next to the code.
  - `vite.config.ts` imports `defineConfig` from `vitest/config`; jsdom env.
- [x] **Step 3: Local quality gate.** Add `build` and `start` scripts to `api`
  (`tsconfig.build.json`). Run lint, format check, typecheck, tests, and build
  for both packages.
  - `api/tsconfig.build.json` emits `dist/` without `*.test.ts`; `node
    dist/index.js` serves `/api/health`. `web` builds to `web/dist`.
  - Root pnpm workspace (`package.json`, `pnpm-workspace.yaml`, one lockfile):
    `pnpm check` runs all five checks for both packages.
  - Docker builds use the repo root as context and install a filtered package
    (`--filter api` / `--filter web`) from the shared lockfile; verified with
    `docker compose up -d --build` and the app through `:5173`.
- [x] **Step 4: GitHub and first CI.** Create a public GitHub repository and
  push. Workflow on `pull_request` and `push` to `main`: pnpm cache, install,
  lint, format check, typecheck, tests, build. Require green checks for merges.
  - Public repo: https://github.com/IgorVoronkov/todo-devops.
  - `.github/workflows/ci.yml`: `checkout@v7`, `pnpm/action-setup@v6` (pnpm
    12.21.0 with store cache), `setup-node@v7` (Node 24), `pnpm install
    --frozen-lockfile`, `pnpm check`. Job `check`, about 20 s.
  - `main` is protected: a pull request is required, the `check` status is
    required, and the rules apply to admins too.
  - Demo: an unused variable in a PR turned `check` red and blocked the merge;
    after the fix it went green and the PR was squashed.
- [ ] **Step 5: Production images.** Multi-stage Dockerfiles: `web` → nginx
  (static files + `/api` proxy to `api:3001`), `api` → compiled `dist` with
  production dependencies. Verify the full local path.
- [ ] **Step 6: Registry.** Build images on PR without pushing. On `main`, push
  to GHCR with `sha-<short>` and `latest` tags; log in with `GITHUB_TOKEN`,
  `permissions: packages: write`, buildx cache.

**Next stage (planned):**

### Module B: CD and server deployment

**Status:** planned

**Plan:**

- [ ] **Step 1: Oracle Cloud VM.** Create an Always Free AMD micro (x86)
  instance: SSH key, firewall, Docker, swap. Card verification is required.
- [ ] **Step 2: Manual deploy.** `/opt/todo/compose.prod.yaml` + `.env`, then
  `docker compose pull && up -d` by hand; check the app and health endpoint.
- [ ] **Step 3: Secrets and variables.** Compare secrets vs variables and their
  levels; create the `production` environment with a required reviewer; add
  `SSH_HOST`, `SSH_USER`, `SSH_KEY`.
- [ ] **Step 4: Automated deploy with approval.** Deploy job: build dependency,
  SSH, `docker compose pull && up -d`, healthcheck.
- [ ] **Step 5: Automated deploy without approval.** Remove the required
  reviewer; compare both models.
- [ ] **Step 6 (optional): Polish.** Rollback by image tag, concurrency,
  notifications.

## Stage template

```md
### <Module name>

**Status:** planned | in progress | completed
**Goal:**

**Plan:**

- [ ] Step 1
- [ ] Step 2

**Outcome:**

- What worked.
- What remains unclear.
```
