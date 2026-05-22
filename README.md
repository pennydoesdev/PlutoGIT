# PlutoGIT

**Universal AI → GitHub Connector**

Push files from any AI model to any GitHub repository. PlutoGIT is a [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server + REST API + web dashboard that acts as the bridge between AI-generated code and your GitHub repositories.

```
AI Model (Claude, GPT, Gemini…)
        │  MCP / REST
        ▼
   PlutoGIT Server
        │  GitHub API
        ▼
  Your Repository
```

---

## Table of Contents

1. [Features](#features)
2. [Supported AI Models](#supported-ai-models)
3. [Architecture Overview](#architecture-overview)
4. [Quick Start](#quick-start)
5. [MCP Server Setup](#mcp-server-setup)
   - [Claude Desktop](#claude-desktop)
   - [Cursor IDE](#cursor-ide)
   - [Windsurf](#windsurf)
   - [Continue.dev](#continuedev)
   - [Zed Editor](#zed-editor)
6. [MCP Tools Reference](#mcp-tools-reference)
7. [REST API Reference](#rest-api-reference)
8. [GitHub OAuth Setup](#github-oauth-setup)
9. [Web Dashboard](#web-dashboard)
   - [Deploy to Vercel](#deploy-to-vercel)
   - [Deploy to Cloudflare Pages](#deploy-to-cloudflare-pages)
   - [Self-Host](#self-host)
10. [GitHub Token & Permissions](#github-token--permissions)
10. [Bulk Upload](#bulk-upload)
11. [Organization Support](#organization-support)
12. [Configuration Reference](#configuration-reference)
13. [SaaS Roadmap](#saas-roadmap)
14. [Contributing](#contributing)

---

## Features

| Feature | Details |
|---------|---------|
| **15 MCP Tools** | Push, read, delete, list files; manage repos, branches, commits |
| **Bulk Push** | Push hundreds of files in a single atomic Git commit |
| **Any AI Model** | Works with Claude, GPT, Gemini, Grok, Mistral, Llama, DeepSeek, Cohere + more |
| **All AI Clients** | Claude Desktop, Cursor, Windsurf, Continue.dev, Zed, and any MCP-compatible client |
| **REST API** | Full HTTP API for models without native MCP support |
| **Web Dashboard** | GUI for managing connections, repos, bulk uploads, and MCP config generation |
| **GitHub OAuth** | Sign in with GitHub — no token pasting, token stays server-side |
| **Org Support** | Works with personal repos and any GitHub organization |
| **Fine-Grained Tokens** | Supports both classic PATs and fine-grained personal access tokens |
| **Binary Files** | Push binary files as base64-encoded blobs |
| **Branch Control** | Create, delete, and switch branches via tools |
| **Vercel / Cloudflare** | Web dashboard deploys to Vercel, Cloudflare Pages, or any Node.js host |

---

## Supported AI Models

PlutoGIT works with **all major AI models**. Models with native MCP support can use PlutoGIT tools directly. All models can use PlutoGIT via the REST API with function/tool calling.

| # | Model | Provider | Native MCP | REST API |
|---|-------|----------|-----------|---------|
| 1 | Claude Opus 4.7 | Anthropic | ✅ | ✅ |
| 2 | Claude Sonnet 4.6 | Anthropic | ✅ | ✅ |
| 3 | Claude Haiku 4.5 | Anthropic | ✅ | ✅ |
| 4 | GPT-4o | OpenAI | Via client | ✅ |
| 5 | GPT-4o mini | OpenAI | Via client | ✅ |
| 6 | o3 | OpenAI | Via client | ✅ |
| 7 | o4-mini | OpenAI | Via client | ✅ |
| 8 | Gemini 2.5 Pro | Google | ✅ | ✅ |
| 9 | Gemini 2.0 Flash | Google | ✅ | ✅ |
| 10 | Gemini 1.5 Pro | Google | Via client | ✅ |
| 11 | Grok-3 | xAI | Via client | ✅ |
| 12 | Grok-2 | xAI | Via client | ✅ |
| 13 | Mistral Large 2 | Mistral | Via client | ✅ |
| 14 | Codestral | Mistral | Via client | ✅ |
| 15 | Llama 3.3 70B | Meta | Via client | ✅ |
| 16 | Llama 3.1 405B | Meta | Via client | ✅ |
| 17 | DeepSeek-V3 | DeepSeek | Via client | ✅ |
| 18 | DeepSeek-R1 | DeepSeek | Via client | ✅ |
| 19 | Command R+ | Cohere | Via client | ✅ |
| 20 | Minimax MoE | Minimax | Via client | ✅ |

> **"Via client"** means the model supports MCP when accessed via a compatible client (e.g., Cursor, Windsurf, Continue.dev) that has PlutoGIT configured as an MCP server.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     AI Clients                          │
│  Claude Desktop │ Cursor │ Windsurf │ Continue │ Zed    │
└───────────────┬─────────────────────────────────────────┘
                │  MCP (stdio or HTTP)
                ▼
┌─────────────────────────────────────────────────────────┐
│              PlutoGIT Server  (server/)                  │
│  ┌────────────────────┐   ┌──────────────────────────┐  │
│  │   MCP Server       │   │   REST API (Express)     │  │
│  │  15 MCP tools      │   │  /api/files, /api/repos  │  │
│  │  stdio transport   │   │  JWT/API-key auth        │  │
│  └─────────┬──────────┘   └──────────┬───────────────┘  │
│            └──────────┬──────────────┘                  │
│               ┌───────▼────────┐                        │
│               │  GitHub Client │  (@octokit/rest)        │
│               └───────┬────────┘                        │
└───────────────────────┼─────────────────────────────────┘
                        │  GitHub REST API v3
                        ▼
              ┌──────────────────┐
              │   GitHub.com     │
              │  Personal Repos  │
              │  Organizations   │
              └──────────────────┘

┌─────────────────────────────────────────────────────────┐
│              Web Dashboard  (web/)                       │
│  Next.js 15 + Tailwind — Deploy to Vercel/CF Pages      │
│  Pages: Dashboard │ Connections │ Repos │ Bulk Upload   │
│         MCP Generator │ Settings                        │
└─────────────────────────────────────────────────────────┘
```

---

## Quick Start

### Prerequisites

- Node.js 18 or later
- A GitHub Personal Access Token ([generate one](https://github.com/settings/tokens))

### 1. Clone and Install

```bash
git clone https://github.com/pennydoesdev/plutogit.git
cd plutogit

# Install all dependencies (server + web)
npm install
```

### 2. Configure the Server

```bash
cd server
cp .env.example .env
```

Open `server/.env` and set:

```env
GITHUB_TOKEN=ghp_your_token_here
GITHUB_COMMITTER_NAME=Your Name
GITHUB_COMMITTER_EMAIL=you@example.com
API_SECRET=a_long_random_secret
```

### 3. Build the MCP Server

```bash
cd server
npm run build
```

### 4. Connect to Your AI Client

See the [MCP Server Setup](#mcp-server-setup) section for your specific client.
The binary is at: `server/dist/mcp-stdio.js`

### 5. (Optional) Run the Web Dashboard

```bash
cd web
cp .env.example .env.local
# Add GITHUB_TOKEN to .env.local
npm run dev
# Open http://localhost:3000
```

---

## MCP Server Setup

PlutoGIT uses **stdio transport** — the AI client launches the server as a child process and communicates over stdin/stdout. No ports, no network required.

### Claude Desktop

**Config file locations:**
- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

**Add to your config:**

```json
{
  "mcpServers": {
    "plutogit": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/plutogit/server/dist/mcp-stdio.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_token_here",
        "GITHUB_COMMITTER_NAME": "Your Name",
        "GITHUB_COMMITTER_EMAIL": "you@example.com"
      }
    }
  }
}
```

Restart Claude Desktop. You'll see the PlutoGIT tools listed in the MCP panel.

**Test it:**
> "Use PlutoGIT to list my GitHub repositories"

---

### Cursor IDE

**Config file:** `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per-project)

```json
{
  "mcpServers": {
    "plutogit": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/plutogit/server/dist/mcp-stdio.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_token_here",
        "GITHUB_COMMITTER_NAME": "Your Name",
        "GITHUB_COMMITTER_EMAIL": "you@example.com"
      }
    }
  }
}
```

Restart Cursor or reload the window. The tools will be available in the AI panel.

---

### Windsurf

**Config file:** `~/.codeium/windsurf/mcp_config.json`

```json
{
  "mcpServers": {
    "plutogit": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/plutogit/server/dist/mcp-stdio.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_token_here",
        "GITHUB_COMMITTER_NAME": "Your Name",
        "GITHUB_COMMITTER_EMAIL": "you@example.com"
      }
    }
  }
}
```

---

### Continue.dev

**Config file:** `~/.continue/config.json`

```json
{
  "experimental": {
    "modelContextProtocolServers": [
      {
        "transport": {
          "type": "stdio",
          "command": "node",
          "args": ["/ABSOLUTE/PATH/TO/plutogit/server/dist/mcp-stdio.js"],
          "env": {
            "GITHUB_TOKEN": "ghp_your_token_here"
          }
        }
      }
    ]
  }
}
```

---

### Zed Editor

**Config file:** `~/.config/zed/settings.json`

```json
{
  "context_servers": {
    "plutogit": {
      "command": {
        "path": "node",
        "args": ["/ABSOLUTE/PATH/TO/plutogit/server/dist/mcp-stdio.js"],
        "env": {
          "GITHUB_TOKEN": "ghp_your_token_here"
        }
      }
    }
  }
}
```

---

## MCP Tools Reference

PlutoGIT exposes **15 MCP tools** organized into three groups.

### File Tools

#### `plutogit_push_file`
Push a single file to a GitHub repository. Creates it if it doesn't exist; updates it if it does.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | ✅ | GitHub username or organization |
| `repo` | string | ✅ | Repository name |
| `path` | string | ✅ | File path relative to repo root |
| `content` | string | ✅ | File content |
| `encoding` | `utf-8` \| `base64` | — | Default: `utf-8` |
| `message` | string | ✅ | Commit message |
| `branch` | string | — | Target branch (default: repo default branch) |
| `committer_name` | string | — | Override committer name |
| `committer_email` | string | — | Override committer email |

**Example prompt:**
> "Use PlutoGIT to push a file called `hello.ts` with content `console.log('hi')` to my repository `myuser/myrepo`"

---

#### `plutogit_push_files`
Push **multiple files in one atomic commit** using the Git Data API. This is the recommended tool for bulk operations.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | ✅ | Repository owner |
| `repo` | string | ✅ | Repository name |
| `files` | array | ✅ | Array of `{path, content, encoding?}` objects |
| `message` | string | ✅ | Commit message for all files |
| `branch` | string | — | Target branch |

**Example prompt:**
> "Use PlutoGIT to push these 3 files to `myuser/myproject`: src/index.ts, src/utils.ts, README.md"

---

#### `plutogit_get_file`
Read the contents of a file from a GitHub repository.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | ✅ | Repository owner |
| `repo` | string | ✅ | Repository name |
| `path` | string | ✅ | File path |
| `branch` | string | — | Branch/tag/SHA |

---

#### `plutogit_delete_file`
Delete a file from a GitHub repository.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | ✅ | Repository owner |
| `repo` | string | ✅ | Repository name |
| `path` | string | ✅ | File path to delete |
| `message` | string | ✅ | Commit message |
| `branch` | string | — | Target branch |

---

#### `plutogit_list_files`
List files and directories at a given path.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | ✅ | Repository owner |
| `repo` | string | ✅ | Repository name |
| `path` | string | — | Directory path (default: root) |
| `branch` | string | — | Branch/tag/SHA |

---

### Repository Tools

#### `plutogit_list_repos`
List all repositories accessible to the configured token.

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | `all\|owner\|member\|public\|private` | `all` | Filter type |
| `sort` | `created\|updated\|pushed\|full_name` | `updated` | Sort order |
| `per_page` | number | `30` | Results per page (max 100) |
| `page` | number | `1` | Page number |

---

#### `plutogit_list_org_repos`
List repositories in a specific organization.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `org` | string | ✅ | Organization login |
| `type` | string | — | Filter type |
| `per_page` | number | — | Max 100 |

---

#### `plutogit_get_repo`
Get metadata for a specific repository.

---

#### `plutogit_create_repo`
Create a new repository.

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `name` | string | ✅ | Repository name |
| `description` | string | — | Short description |
| `private` | boolean | `false` | Private repo |
| `org` | string | — | Create under org |
| `auto_init` | boolean | `true` | Initialize with README |
| `gitignore_template` | string | — | e.g. `Node`, `Python` |
| `license_template` | string | — | e.g. `mit`, `apache-2.0` |

---

#### `plutogit_fork_repo`
Fork a repository to your account or an organization.

---

#### `plutogit_list_orgs`
List all GitHub organizations the authenticated user belongs to.

---

#### `plutogit_verify_token`
Verify the configured GitHub token and list its scopes. Use this to confirm PlutoGIT is correctly set up.

---

### Branch Tools

#### `plutogit_list_branches`
List all branches in a repository.

#### `plutogit_create_branch`
Create a new branch from an existing branch (defaults to the default branch).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | ✅ | Repository owner |
| `repo` | string | ✅ | Repository name |
| `name` | string | ✅ | New branch name |
| `from_branch` | string | — | Source branch |

#### `plutogit_delete_branch`
Delete a branch. Cannot delete protected branches.

#### `plutogit_list_commits`
List commit history, optionally filtered by path.

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `owner` | string | ✅ | Repository owner |
| `repo` | string | ✅ | Repository name |
| `branch` | string | — | Branch to list |
| `path` | string | — | Filter by file path |
| `limit` | number | `20` | Max commits (max 100) |

#### `plutogit_get_commit`
Get details of a specific commit by SHA.

---

## REST API Reference

The PlutoGIT REST API provides the same functionality as the MCP tools, accessible over HTTP. Useful for:
- AI models without native MCP support (use function/tool calling)
- CI/CD pipelines
- Custom integrations
- Testing

**Base URL:** `http://localhost:3001` (or your deployed server URL)

**Authentication:** Include your API key in every request:
```
X-API-Key: your_api_secret_here
```
or:
```
Authorization: Bearer your_api_secret_here
```

---

### Push a Single File

```http
POST /api/files/push
Content-Type: application/json

{
  "owner": "myuser",
  "repo": "myrepo",
  "path": "src/index.ts",
  "content": "console.log('hello');",
  "encoding": "utf-8",
  "message": "feat: add index file",
  "branch": "main"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sha": "abc123...",
    "url": "https://github.com/myuser/myrepo/commit/abc123",
    "branch": "main",
    "filesChanged": 1
  }
}
```

---

### Push Multiple Files (Bulk)

```http
POST /api/files/push-bulk
Content-Type: application/json

{
  "owner": "myuser",
  "repo": "myrepo",
  "branch": "main",
  "message": "feat: initial project files",
  "files": [
    { "path": "src/index.ts", "content": "export {};" },
    { "path": "src/utils.ts", "content": "export const add = (a: number, b: number) => a + b;" },
    { "path": "README.md", "content": "# My Project" }
  ]
}
```

---

### List Repositories

```http
GET /api/repos?type=all&sort=updated&per_page=30
```

### Get a Repository

```http
GET /api/repos/:owner/:repo
```

### Create a Repository

```http
POST /api/repos
Content-Type: application/json

{
  "name": "my-new-repo",
  "description": "Created via PlutoGIT",
  "private": false,
  "auto_init": true
}
```

### List Branches

```http
GET /api/repos/:owner/:repo/branches
```

### Create a Branch

```http
POST /api/repos/:owner/:repo/branches
Content-Type: application/json

{ "name": "feature/my-feature", "from_branch": "main" }
```

### Health Check

```http
GET /health
```
```json
{ "status": "ok", "service": "plutogit", "version": "1.0.0" }
```

---

## GitHub OAuth Setup

The web dashboard uses **GitHub OAuth** for authentication. This means:
- Users log in once with their GitHub account — no copy-pasting tokens into a UI.
- The OAuth access token is stored in an encrypted server-side JWT cookie. It is **never** sent to the browser or logged.
- The signed-in user's own token is used for all GitHub API operations, so actions are attributed to the right account.

### Create a GitHub OAuth App

1. Go to [github.com/settings/developers](https://github.com/settings/developers) → **OAuth Apps** → **New OAuth App**.

2. Fill in the form:

   | Field | Development | Production |
   |-------|-------------|------------|
   | Application name | `PlutoGIT (dev)` | `PlutoGIT` |
   | Homepage URL | `http://localhost:3000` | `https://your-app.vercel.app` |
   | Authorization callback URL | `http://localhost:3000/api/auth/callback/github` | `https://your-app.vercel.app/api/auth/callback/github` |

3. Click **Register application**.

4. Copy the **Client ID** and generate a **Client Secret**.

5. Add them to `web/.env.local`:

   ```env
   GITHUB_CLIENT_ID=your_client_id_here
   GITHUB_CLIENT_SECRET=your_client_secret_here
   NEXTAUTH_SECRET=run_openssl_rand_hex_32
   NEXTAUTH_URL=http://localhost:3000
   ```

6. Generate `NEXTAUTH_SECRET`:

   ```bash
   openssl rand -hex 32
   ```

That's it. Restart the dev server and you'll see the GitHub sign-in page at `http://localhost:3000/login`.

### OAuth vs. PAT

| | GitHub OAuth | Personal Access Token |
|--|---|---|
| Setup | Create one OAuth App | Generate per user |
| UX | Click "Sign in with GitHub" | Paste token into UI |
| Token storage | Encrypted JWT cookie (server-only) | `.env` file |
| Revocation | GitHub Settings → OAuth Apps | GitHub Settings → Tokens |
| Multi-user | Yes — each user signs in with their own account | No — single shared token |
| Recommended for | Web dashboard, shared deployments | MCP server (CLI mode) |

### Scopes Requested

| Scope | Reason |
|-------|--------|
| `repo` | Read/write all repositories (public + private) |
| `read:org` | List org memberships and browse org repos |
| `write:org` | Create repositories inside organizations (required when the org has OAuth App access restrictions enabled) |
| `user:email` | Read email for commit identity |

### For Organization OAuth Apps

If you want to allow multiple members of an organization to sign in:

1. Create the OAuth App under the **organization** account (Settings → Developer settings).
2. In org Settings → OAuth Application policy, approve the app.
3. No code changes needed — the same flow works.

---

## Web Dashboard

The web dashboard (`web/`) is a Next.js application providing a GUI for all PlutoGIT features.

### Pages

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/` | Overview, stats, supported models |
| Connections | `/connections` | Add and test GitHub tokens |
| Repositories | `/repositories` | Browse accessible repositories |
| Bulk Upload | `/bulk-upload` | Drag & drop files, edit paths, push |
| MCP Generator | `/mcp-generator` | Generate configs for all AI clients |
| Settings | `/settings` | Committer identity, server config |

---

### Docker (Recommended for self-hosting)

Run the full PlutoGIT stack — REST API server + web dashboard + nginx — with one command.

```bash
# 1. Copy and fill in the env file
cp .env.docker.example .env.docker
# Set: GITHUB_TOKEN, API_SECRET, NEXTAUTH_SECRET,
#      GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, NEXTAUTH_URL

# 2. Build and start
docker compose --env-file .env.docker up --build

# Dashboard → http://localhost:3000
# REST API  → http://localhost:3001
```

**Production with nginx (ports 80/443):**

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  --env-file .env.docker \
  up -d --build
```

See `nginx/nginx.conf` for the HTTPS / Let's Encrypt config (all pre-written, just uncomment your domain).

---

### Deploy to Vercel

Vercel is the recommended hosting platform for the web dashboard.

**Steps:**

1. Fork or clone this repository to your GitHub account.

2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.

3. Set the **Root Directory** to `web`.

4. Add these **Environment Variables** in the Vercel dashboard:

   | Variable | Value |
   |----------|-------|
   | `GITHUB_TOKEN` | Your GitHub PAT |
   | `GITHUB_COMMITTER_NAME` | Your name |
   | `GITHUB_COMMITTER_EMAIL` | Your email |

5. Click **Deploy**.

Your dashboard will be live at `https://your-project.vercel.app`.

> **Security note:** Vercel environment variables are server-side only. Your token is never exposed to the browser.

---

### Deploy to Cloudflare Pages

1. Fork this repository.

2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages**.

3. Connect your GitHub account and select the PlutoGIT repository.

4. Set:
   - **Framework preset:** Next.js
   - **Root directory:** `web`
   - **Build command:** `npm run build`
   - **Build output directory:** `.next`

5. Add the same environment variables as the Vercel section.

6. Deploy.

> For Cloudflare Pages, you may need the `@cloudflare/next-on-pages` adapter. See `docs/deployment.md`.

---

### Self-Host

Run the web dashboard on any Node.js server:

```bash
cd web
cp .env.example .env.local
# Edit .env.local with your GitHub token

npm install
npm run build
npm start
# Runs on port 3000 by default
```

For production, use a process manager like PM2:

```bash
npm install -g pm2
pm2 start npm --name "plutogit-web" -- start
pm2 save && pm2 startup
```

---

## GitHub Token & Permissions

### Classic Personal Access Token (recommended for simplicity)

Generate at: https://github.com/settings/tokens

**Required scopes:**

| Scope | Why |
|-------|-----|
| `repo` | Read/write access to private repositories, create repos |
| `public_repo` | Read/write access to public repositories (included in `repo`) |
| `read:org` | List organizations you belong to |
| `workflow` | Push `.github/workflows/` files (optional) |
| `delete_repo` | Delete repositories (optional) |

**Minimal setup** (public repos only): `public_repo`

**Full setup** (recommended): `repo`, `read:org`

---

### Fine-Grained Personal Access Token

Generate at: https://github.com/settings/tokens?type=beta

**Repository permissions:**

| Permission | Level | Why |
|-----------|-------|-----|
| Contents | Read & Write | Push/read/delete files |
| Metadata | Read | List repos, get repo info |
| Administration | Read & Write | Create repos (optional) |

**Account permissions:**

| Permission | Level | Why |
|-----------|-------|-----|
| Git SSH keys | — | Not needed |

For **organization access**, the org admin must approve fine-grained token access in org settings.

---

### Organization Tokens

To push to organization repositories:
1. Use a classic token with `repo` scope, **or**
2. Use a fine-grained token with the org set as the resource owner
3. Ensure SSO is authorized if the org requires it (classic tokens: Settings → Configure SSO)

---

## Bulk Upload

PlutoGIT's bulk upload creates a **single atomic Git commit** for all files using the [Git Data API](https://docs.github.com/en/rest/git). This means:

- One commit for all files (clean history)
- Faster than sequential file pushes
- Atomic — either all files succeed or none do
- Supports text and binary files

### Using MCP (in AI conversation)

```
Push these files to github.com/myuser/myrepo:
- src/index.ts: [content here]
- src/utils.ts: [content here]
- tests/index.test.ts: [content here]
Commit message: "feat: initial implementation"
```

### Using Web Dashboard

1. Open `/bulk-upload`
2. Drag & drop files onto the drop zone (or click to browse)
3. Edit the repository path for each file if needed
4. Set owner, repo, branch, and commit message
5. Click **Push Files to GitHub**

### Using REST API

```bash
curl -X POST http://localhost:3001/api/files/push-bulk \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your_secret" \
  -d '{
    "owner": "myuser",
    "repo": "myrepo",
    "message": "feat: add project files",
    "files": [
      { "path": "src/index.ts", "content": "..." },
      { "path": "README.md", "content": "..." }
    ]
  }'
```

---

## Organization Support

PlutoGIT fully supports GitHub organizations.

### List org repos

```
Use PlutoGIT to list repositories in the "my-company" organization
```
Or: `plutogit_list_org_repos` with `org: "my-company"`

### Create repo in an org

```
Use PlutoGIT to create a private repository called "backend-api" in the "my-company" org
```
Or: `plutogit_create_repo` with `org: "my-company"`, `name: "backend-api"`, `private: true`

### Push to org repo

```
Use PlutoGIT to push src/server.ts to my-company/backend-api
```
Or: `plutogit_push_file` with `owner: "my-company"`, `repo: "backend-api"`

### Requirements

- Your token must have `repo` scope (classic) or appropriate fine-grained permissions
- For private org repos, the org must have granted access to your token
- For fine-grained tokens, the token resource owner must be the organization

---

## Configuration Reference

### Server (`server/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `GITHUB_TOKEN` | *(required)* | GitHub Personal Access Token |
| `GITHUB_COMMITTER_NAME` | `PlutoGIT Bot` | Default commit author name |
| `GITHUB_COMMITTER_EMAIL` | `plutogit@noreply.github.com` | Default commit author email |
| `PORT` | `3001` | REST API server port |
| `HOST` | `0.0.0.0` | Server bind address |
| `API_SECRET` | *(required)* | Key to authenticate REST API requests |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `LOG_LEVEL` | `info` | Logging verbosity |
| `RATE_LIMIT_MAX` | `100` | Max requests per window |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate limit window in milliseconds |

### Web Dashboard (`web/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | ✅ | GitHub PAT for server-side API calls |
| `GITHUB_COMMITTER_NAME` | — | Override committer name |
| `GITHUB_COMMITTER_EMAIL` | — | Override committer email |
| `PLUTOGIT_SERVER_URL` | — | Point to a separate PlutoGIT server |
| `PLUTOGIT_API_KEY` | — | API key for the separate server |

---

## SaaS Roadmap

PlutoGIT is designed to grow into a hosted SaaS product. Planned features:

### Phase 1 — MVP (current)
- [x] MCP server with 15 tools
- [x] REST API
- [x] Web dashboard
- [x] Bulk push via Git Data API
- [x] Personal + org repo support

### Phase 2 — Multi-user
- [ ] User accounts and auth (Clerk / NextAuth)
- [ ] Per-user GitHub token storage (encrypted at rest)
- [ ] Usage tracking and audit log
- [ ] Webhook notifications on push

### Phase 3 — SaaS
- [ ] Subscription tiers (Free / Pro / Team / Enterprise)
- [ ] Hosted PlutoGIT server (no self-hosting required)
- [ ] Team management and RBAC
- [ ] Fine-grained per-repo access control
- [ ] API rate limiting per plan
- [ ] Dashboard analytics (pushes/day, active models, etc.)
- [ ] GitHub App OAuth (no PAT required)
- [ ] Zapier / n8n integrations

### Phase 4 — Platform
- [ ] Plugin marketplace (custom tools)
- [ ] Workflow templates (e.g. "AI generates component → auto PR")
- [ ] AI model routing (pick cheapest model per task)
- [ ] Batch jobs / scheduled pushes

---

## Contributing

Contributions are welcome! Please open an issue to discuss large changes before submitting a PR.

```bash
# Clone
git clone https://github.com/pennydoesdev/plutogit.git
cd plutogit

# Install
npm install

# Run server in dev mode
cd server && npm run dev

# Run web dashboard in dev mode
cd web && npm run dev
```

### Project Structure

```
plutogit/
├── server/              # MCP Server + REST API (Node.js/TypeScript)
│   ├── src/
│   │   ├── mcp/         # MCP protocol + 15 tools
│   │   ├── github/      # GitHub API integration
│   │   ├── api/         # Express REST API
│   │   ├── config.ts    # Environment config
│   │   ├── types.ts     # Shared TypeScript types
│   │   ├── index.ts     # REST server entry point
│   │   └── mcp-stdio.ts # MCP stdio entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── web/                 # Next.js Web Dashboard
│   ├── src/
│   │   ├── app/         # Next.js App Router pages + API routes
│   │   ├── components/  # React components
│   │   └── lib/         # Utilities
│   ├── .env.example
│   ├── package.json
│   └── next.config.ts
│
├── examples/            # Config examples and scripts
├── docs/                # Extended documentation
└── README.md
```

---

## License

MIT © PlutoGIT Contributors
