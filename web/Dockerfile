# ─────────────────────────────────────────────────────────────────────────────
# PlutoGIT — Web Dashboard (Next.js 15)
#
# Multi-stage build using Next.js "standalone" output:
#   deps     — install dependencies
#   builder  — build the Next.js app (output: 'standalone')
#   runner   — copy only .next/standalone + static assets (~50 MB image)
#
# next.config.ts must have output: 'standalone' (already set).
# ─────────────────────────────────────────────────────────────────────────────

# ── Stage 1: install deps ─────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci


# ── Stage 2: build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build-time env vars needed by Next.js (non-secret only).
# Secret vars (tokens, OAuth creds) are injected at runtime — never baked in.
ARG NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}

RUN npm run build


# ── Stage 3: minimal runtime image ────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
# Disable Next.js telemetry inside containers
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup -S plutogit && adduser -S plutogit -G plutogit

# Standalone output includes its own node_modules — no separate npm ci needed.
# Structure expected by Next.js standalone server:
#   /app/server.js          ← entry point
#   /app/node_modules/      ← trimmed deps
#   /app/.next/static/      ← hashed client bundles
#   /app/public/            ← static assets
COPY --from=builder --chown=plutogit:plutogit /app/.next/standalone ./
COPY --from=builder --chown=plutogit:plutogit /app/.next/static     ./.next/static
COPY --from=builder --chown=plutogit:plutogit /app/public           ./public

USER plutogit

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]
