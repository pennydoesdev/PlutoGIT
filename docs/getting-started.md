# Getting Started with PlutoGIT

This guide walks you through setting up PlutoGIT from scratch in under 10 minutes.

## Step 1: Clone the Repository

```bash
git clone https://github.com/pennydoesdev/plutogit.git
cd plutogit
npm install
```

## Step 2: Get a GitHub Token

1. Go to https://github.com/settings/tokens
2. Click **Generate new token (classic)**
3. Give it a name like `PlutoGIT`
4. Select scopes:
   - `repo` — required for private repositories
   - `read:org` — required for org repository listing
5. Click **Generate token** and copy it immediately

## Step 3: Configure the Server

```bash
cd server
cp .env.example .env
```

Open `server/.env` and fill in:

```env
GITHUB_TOKEN=ghp_xxxx
GITHUB_COMMITTER_NAME=Your Name
GITHUB_COMMITTER_EMAIL=you@example.com
API_SECRET=generate-with-openssl-rand-hex-32
```

## Step 4: Build the Server

```bash
npm run build
```

This compiles TypeScript to `server/dist/`. The MCP binary is at `server/dist/mcp-stdio.js`.

## Step 5: Add to Your AI Client

Copy the absolute path to `server/dist/mcp-stdio.js` and add it to your AI client config.

**Claude Desktop example:**

```json
{
  "mcpServers": {
    "plutogit": {
      "command": "node",
      "args": ["/Users/you/plutogit/server/dist/mcp-stdio.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_token"
      }
    }
  }
}
```

## Step 6: Test It

Ask your AI model:
> "Use PlutoGIT to verify my GitHub token"

You should see your GitHub username and token scopes in the response.

Then try a real push:
> "Use PlutoGIT to push a file called hello.txt with content 'Hello World' to myusername/myrepo"

## Step 7: (Optional) Web Dashboard

```bash
cd web
cp .env.example .env.local
# Add your GITHUB_TOKEN to .env.local
npm run dev
```

Visit http://localhost:3000 to use the web GUI.
