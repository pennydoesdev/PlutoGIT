# Deployment Guide

## Web Dashboard Deployment

### Vercel (Recommended)

Vercel is the easiest deployment target for the PlutoGIT web dashboard.

1. Push your fork to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Set **Root Directory** to `web`.
4. Add environment variables:
   - `GITHUB_TOKEN` — your GitHub PAT
   - `GITHUB_COMMITTER_NAME` — commit author name
   - `GITHUB_COMMITTER_EMAIL` — commit author email
5. Click Deploy.

Your dashboard is live at `https://your-project.vercel.app`.

### Cloudflare Pages

1. Fork the repo.
2. In Cloudflare Dashboard → Workers & Pages → Create → Pages.
3. Connect GitHub and select the repo.
4. Configure:
   - Framework preset: **Next.js**
   - Root directory: `web`
   - Build command: `npm run build`
   - Build output: `.next`
5. Add environment variables (same as Vercel section).
6. Deploy.

For full Cloudflare compatibility, install the edge adapter:
```bash
cd web
npm install @cloudflare/next-on-pages
```

Add to `next.config.ts`:
```ts
import { setupDevPlatform } from "@cloudflare/next-on-pages/next-dev";
if (process.env.NODE_ENV === "development") await setupDevPlatform();
```

### GitHub Pages (Static Export)

GitHub Pages only supports static HTML/CSS/JS. To use it:

1. In `web/next.config.ts`, uncomment `output: 'export'`.
2. Run `npm run build` — output goes to `web/out/`.
3. Push the `out/` directory to the `gh-pages` branch.

**Limitations with static export:**
- No server-side API routes — the GitHub token cannot be kept server-side.
- You would need to configure a separate PlutoGIT REST server and point the static frontend at it via `NEXT_PUBLIC_API_URL`.
- This exposes the API URL publicly; ensure your server has auth configured.

For GitHub Pages, we recommend deploying the static UI + a separate PlutoGIT REST server on Railway, Fly.io, or a VPS.

## MCP Server Deployment

The MCP server runs as a **local process** launched by the AI client — no hosting required for stdio mode.

### Remote / HTTP MCP Server (Advanced)

To run PlutoGIT as a remote MCP server (accessible from multiple machines):

```bash
cd server
npm run start
# REST API available at http://your-server:3001
```

Some MCP clients support HTTP SSE transport instead of stdio. To add HTTP transport to the MCP server, you would wrap `createMcpServer()` with `StreamableHTTPServerTransport` from the MCP SDK. This is planned for a future release.

## Self-Hosted Full Stack

Run both the REST API server and web dashboard on a single VPS:

**Using PM2:**

```bash
# Server
cd server && npm run build
pm2 start npm --name "plutogit-api" -- start

# Web
cd web && npm run build
pm2 start npm --name "plutogit-web" -- start

pm2 save && pm2 startup
```

**Using Docker (example Dockerfile for server):**

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --production
COPY server/dist ./dist
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

**Nginx reverse proxy example:**

```nginx
server {
    listen 443 ssl;
    server_name plutogit.yourdomain.com;

    location /api/ {
        proxy_pass http://localhost:3001;
    }

    location / {
        proxy_pass http://localhost:3000;
    }
}
```
