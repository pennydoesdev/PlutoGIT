# Deployment Guide

## Docker (Recommended for self-hosting)

PlutoGIT ships with production-ready Dockerfiles and a `docker-compose.yml` that
spins up both services — the MCP/REST API server and the Next.js dashboard — with
a single command.

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine + Compose v2

### Quick start

```bash
# 1. Copy and fill in the environment file
cp .env.docker.example .env.docker
# Edit .env.docker — at minimum set:
#   GITHUB_TOKEN, API_SECRET, NEXTAUTH_SECRET,
#   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, NEXTAUTH_URL

# 2. Build images and start
docker compose --env-file .env.docker up --build

# Dashboard → http://localhost:3000
# REST API  → http://localhost:3001
```

### Production (with nginx)

The production overlay removes direct port exposure from the app containers
and puts nginx in front on ports 80/443.

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  --env-file .env.docker \
  up -d --build
```

Set `NEXTAUTH_URL` to your public domain in `.env.docker`.

### Adding HTTPS (Let's Encrypt)

```bash
# 1. Point your domain's A record at the server IP.

# 2. Install certbot on the host
apt install certbot

# 3. Get a certificate (stop nginx first if already running)
certbot certonly --standalone -d your-domain.com

# 4. In nginx/nginx.conf:
#    - Uncomment the HTTPS server block
#    - Replace YOUR_DOMAIN with your actual domain
#    - Uncomment the ssl_certificate paths

# 5. In docker-compose.prod.yml uncomment the /etc/letsencrypt volume mount

# 6. Restart
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  --env-file .env.docker up -d
```

Auto-renewal: add a cron job on the host:
```
0 0 * * * certbot renew --quiet && docker exec plutogit-nginx nginx -s reload
```

### Useful commands

```bash
# View logs
docker compose --env-file .env.docker logs -f

# Rebuild a single service after code changes
docker compose --env-file .env.docker up -d --build web

# Stop everything
docker compose --env-file .env.docker down

# Stop and remove volumes
docker compose --env-file .env.docker down -v
```

### Image sizes

| Stage | Approx. size |
|-------|-------------|
| `plutogit-server` | ~180 MB |
| `plutogit-web` (standalone) | ~250 MB |
| nginx | ~25 MB |

---

## Fly.io

Fly.io runs Docker containers globally and is a great middle ground between
"run it yourself" and a managed PaaS.

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Deploy the server
cd server
fly launch --name plutogit-server --no-deploy
fly secrets set GITHUB_TOKEN=... API_SECRET=... CORS_ORIGIN=https://your-web.fly.dev
fly deploy

# Deploy the web dashboard
cd web
fly launch --name plutogit-web --no-deploy
fly secrets set GITHUB_CLIENT_ID=... GITHUB_CLIENT_SECRET=... \
  NEXTAUTH_SECRET=... NEXTAUTH_URL=https://plutogit-web.fly.dev \
  PLUTOGIT_SERVER_URL=https://plutogit-server.fly.dev \
  PLUTOGIT_API_KEY=...
fly deploy
```

---

## Railway

Railway supports Docker deploys from a `Dockerfile` directly.

1. Create two Railway services (one for `server/`, one for `web/`).
2. Point each service at the correct subdirectory (`server/` or `web/`).
3. Set environment variables in the Railway dashboard.
4. Railway auto-detects the `Dockerfile` and builds on every push.

---

## Web Dashboard — PaaS options

### Vercel (easiest)

1. Push your fork to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Set **Root Directory** to `web`.
4. Add environment variables:
   - `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
   - `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
   - `GITHUB_TOKEN` (fallback)
5. Click Deploy.

> Note: `output: 'standalone'` in `next.config.ts` is ignored by Vercel — it
> uses its own build pipeline. No change needed.

### Cloudflare Pages

1. Fork the repo.
2. Cloudflare Dashboard → Workers & Pages → Create → Pages.
3. Connect GitHub, select the repo.
4. Configure:
   - Framework preset: **Next.js**
   - Root directory: `web`
   - Build command: `npm run build`
   - Build output: `.next`
5. Add the same environment variables as Vercel.

> NextAuth v4 uses Node.js crypto internally, which isn't available on the
> Cloudflare edge runtime. If you hit issues, upgrade to Auth.js v5 which
> has native edge support.

### GitHub Pages (static export only)

GitHub Pages only serves static HTML — no API routes, no server-side code.

1. In `web/next.config.ts`, change `output` to `'export'`.
2. Run `npm run build` — output goes to `web/out/`.
3. Push `web/out/` to the `gh-pages` branch.

**Limitations:** No server-side API routes means the GitHub token cannot
be kept server-side. The static UI needs to point at a separately hosted
PlutoGIT REST server via `NEXT_PUBLIC_API_URL`.

---

## MCP Server — deployment notes

The MCP **stdio** binary (`dist/mcp-stdio.js`) is always run **locally** on
the end-user's machine — it's launched as a child process by the AI client
(Claude Desktop, Cursor, etc.) and communicates over stdin/stdout. No hosting
is needed for it.

The **REST API** (`dist/index.js`, port 3001) is what you host in Docker or
on a server, and it's what the web dashboard calls internally.

### Running on a plain VPS with PM2

```bash
cd server && npm run build
npm install -g pm2
pm2 start dist/index.js --name plutogit-api
pm2 save && pm2 startup

cd web && npm run build
pm2 start npm --name plutogit-web -- start
pm2 save
```
