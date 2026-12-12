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

Not selected. We discuss the next module in dialogue; once agreed, its goal and
step-by-step plan will appear here.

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
