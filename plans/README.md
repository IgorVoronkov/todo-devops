# Docker Compose roadmap

The goal is to start the Todo app in three containers (`web`, `api`, and `db`)
with one command and trace a request from the browser to PostgreSQL and back.
The starting point is [running the app manually](01-baseline.md).

## Progress

- **Current stage** — 1. Backend Dockerfile. The single-stage Junior variant is implemented.
- **Completed stages** — None yet.
- **Next step** — Review the dependency cache in the current Dockerfile and compare it with a multi-stage TypeScript build.
- **Decisions and checks** — Built the `todo-api:junior` image with `pnpm install --frozen-lockfile`. The container started with `pnpm dev`, and `POST /api/tasks` with an empty JSON object returned HTTP 400 with `title is required` before querying PostgreSQL.

## Stages

### 1. Backend Dockerfile

- **Junior** — Use a single Node.js image, install dependencies, and start the API with the existing script.
- **Mid-level** — Install dependencies reproducibly from the lockfile and order the copy steps so source changes can reuse the cached dependency layer.
- **Senior** — Compile TypeScript in a separate build stage, then run the compiled JavaScript with production dependencies as a non-root user.
- [ ] Compare the variants, choose one, and build the API image.

### 2. Frontend Dockerfile

- **Junior** — Run Vite in a Node.js container.
- **Mid-level** — Build React in a separate stage, then use Nginx to serve the build output and proxy `/api` requests to the backend.
- **Senior** — Run the web server as a non-root user and apply separate caching rules to HTML and files with hashes in their names.
- [ ] Compare the variants, choose one, and open the page served by the container.

### 3. PostgreSQL Dockerfile and initialization

- **Junior** — Use a minimal Dockerfile based on the official PostgreSQL 17 image. Mount the existing SQL files when starting the container.
- **Mid-level** — Include the schema and seed data in the image and define the order in which they run when initializing an empty database.
- **Senior** — Pin the exact version of the base image and review how to update the schema of an existing database while preserving its data.
- [ ] Compare the variants and verify that the chosen approach creates the `tasks` table and loads the initial tasks into an empty database.

### 4. Docker Compose configuration

- **Junior** — Define three services and publish one frontend port. Services reach each other by name on the Compose network.
- **Mid-level** — Add a PostgreSQL readiness check and a named volume for the data.
- **Senior** — Manage environment variables and restrict network access so only the API can connect to the database.
- [ ] Compare the variants, choose one, and verify the configuration for all three services with `docker compose config`.

### 5. End-to-end verification

- [ ] Start the project with `docker compose up --build -d` and confirm that `docker compose ps` shows three running containers.
- [ ] Add a task in the browser, reload the page, and verify that the task is still there. Trace the request through the frontend, API, and database. If something fails, inspect the logs with `docker compose logs`.

## How to run practice sessions

Start a new session for each stage. For each configuration, begin with a working
Junior variant and walk through it line by line. Then review the Mid-level
variant and explain the practical problem it solves. Finally, review the Senior
variant and discuss when the extra complexity is worth it. After comparing the
variants, choose together which one to use in the project.

Read the Progress section at the start of each session. At the end,
update it with the current stage, chosen variant, check results, and the
specific next step. When a stage is complete, check it off and record the date.
If you stop partway through, record which variant or check to resume with.
