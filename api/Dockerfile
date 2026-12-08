FROM node:26-bookworm-slim
WORKDIR /app

RUN npm install --global pnpm@12.21.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src

EXPOSE 3001
CMD ["pnpm", "dev"]
