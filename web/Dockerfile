FROM node:24-bookworm-slim
WORKDIR /app
RUN npm install --global pnpm@12.21.0
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY web/package.json ./web/
RUN pnpm install --frozen-lockfile --filter web
COPY web/index.html web/tsconfig.json web/vite.config.ts ./web/
COPY web/src ./web/src
WORKDIR /app/web
CMD ["pnpm", "dev", "--host", "0.0.0.0"]
