# ─────────────────────────────────────────────────────────────────────────────
# PlutoGIT — MCP / REST API Server
#
# Multi-stage build:
#   deps     — install all dependencies (including devDeps needed for build)
#   builder  — compile TypeScript → dist/
#   runner   — minimal production image (only dist/ + prod node_modules)
#
# The resulting image exposes port 3001 (REST API).
# The MCP stdio binary (dist/mcp-stdio.js) is also present and can be used
# by mounting the container or copying the binary out.
# ─────────────────────────────────────────────────────────────────────────────

# ── Stage 1: install deps ─────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app

# Copy only manifests first so Docker layer-caches npm install
COPY package.json package-lock.json* ./
RUN npm ci


# ── Stage 2: compile TypeScript ───────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build


# ── Stage 3: lean production image ────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Non-root user for security
RUN addgroup -S plutogit && adduser -S plutogit -G plutogit

# Only copy compiled output and production deps
COPY --from=builder /app/dist ./dist
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Drop to non-root
USER plutogit

EXPOSE 3001

# Health-check: REST API must return 200 on /health
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3001/health || exit 1

CMD ["node", "dist/index.js"]
