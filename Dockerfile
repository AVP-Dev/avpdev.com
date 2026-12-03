# syntax=docker/dockerfile:1.7
# Этап 1: Сборка приложения
FROM oven/bun:1.4.2 AS builder

WORKDIR /app

# Сначала зависимости: изменения кода не инвалидируют слой установки.
COPY package.json bun.lock ./
RUN --mount=type=cache,id=avpdev-bun-install,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

COPY . .

# Astro хранит incremental build cache в node_modules/.astro.
# BuildKit сохраняет его между сборками на одном и том же builder-е.
RUN --mount=type=cache,id=avpdev-astro-incremental,target=/app/node_modules/.astro \
    bun run build

# Этап 2: Производственный образ
FROM oven/bun:1.4.2 AS production

WORKDIR /app

RUN groupadd -r astro_group && useradd -r -g astro_group astro_user
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

RUN chown -R astro_user:astro_group .
USER astro_user

EXPOSE 3000
ENV HOST=0.0.0.0
ENV PORT=3000
ENV ASTRO_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000 || exit 1

CMD ["bun", "./dist/server/entry.mjs"]
