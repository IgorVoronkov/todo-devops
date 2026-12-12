FROM node:24-bookworm-slim
WORKDIR /app
RUN npm install --global pnpm@12.21.0
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY api/package.json ./api/
RUN pnpm install --frozen-lockfile --filter api
COPY api/tsconfig.json ./api/
COPY api/src ./api/src
WORKDIR /app/api
CMD ["pnpm", "dev"]
