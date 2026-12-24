FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable

WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile --filter backend...

ENV NODE_ENV=production \
  PORT=3002 \
  DATABASE_PATH=/data/diemtua.db

EXPOSE 3002
CMD ["pnpm", "--filter", "backend", "start"]
