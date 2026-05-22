# REST API Reference

## Authentication

All `/api/*` endpoints require an API key:

```http
X-API-Key: your_api_secret
```
or
```http
Authorization: Bearer your_api_secret
```

The API key is set via `API_SECRET` in `server/.env`.

The `/health` endpoint is unauthenticated.

---

## Base URL

Development: `http://localhost:3001`

---

## Files

### POST /api/files/push
Push a single file. Creates or updates.

**Body:**
```json
{
  "owner": "string (required)",
  "repo": "string (required)",
  "path": "string (required) — repo-relative path",
  "content": "string (required)",
  "encoding": "utf-8 | base64 (optional, default utf-8)",
  "message": "string (required) — commit message",
  "branch": "string (optional)"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "sha": "abc123...",
    "url": "https://github.com/.../commit/abc123",
    "branch": "main",
    "filesChanged": 1
  }
}
```

---

### POST /api/files/push-bulk
Push multiple files in one atomic commit.

**Body:**
```json
{
  "owner": "string (required)",
  "repo": "string (required)",
  "files": [
    { "path": "src/index.ts", "content": "...", "encoding": "utf-8" }
  ],
  "message": "string (required)",
  "branch": "string (optional)"
}
```

**Response 200:** Same as push-single but `filesChanged` = number of files.

---

### GET /api/files/:owner/:repo/*
Get file contents.

Query: `?branch=main`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "content": "file content...",
    "sha": "abc123",
    "encoding": "base64",
    "size": 1024
  }
}
```

---

### DELETE /api/files/:owner/:repo/*
Delete a file.

**Body:**
```json
{
  "message": "chore: delete old file",
  "branch": "main"
}
```

---

### GET /api/files/list/:owner/:repo/*
List directory contents.

Query: `?branch=main`

**Response 200:**
```json
{
  "success": true,
  "data": [
    { "name": "index.ts", "path": "src/index.ts", "type": "file", "size": 512, "sha": "...", "url": "..." }
  ]
}
```

---

## Repositories

### GET /api/repos
List accessible repositories.

Query: `?type=all&sort=updated&per_page=30&page=1`

### GET /api/repos/:owner/:repo
Get repository info.

### POST /api/repos
Create a repository.

**Body:**
```json
{
  "name": "my-repo",
  "description": "optional",
  "private": false,
  "org": "optional-org-name",
  "auto_init": true
}
```

### GET /api/repos/org/:org
List repos in an organization.

### GET /api/repos/orgs
List user's organizations.

### GET /api/repos/verify
Verify the configured token.

### POST /api/repos/:owner/:repo/fork
Fork a repository. Body: `{ "org": "optional" }`

---

## Branches

### GET /api/repos/:owner/:repo/branches
List branches.

### POST /api/repos/:owner/:repo/branches
Create a branch. Body: `{ "name": "feature/x", "from_branch": "main" }`

### DELETE /api/repos/:owner/:repo/branches/:branch
Delete a branch.

---

## Commits

### GET /api/repos/:owner/:repo/commits
List commits. Query: `?branch=main&path=src/index.ts&limit=20`

### GET /api/repos/:owner/:repo/commits/:sha
Get a commit.

---

## Error Responses

All errors return:

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request — missing or invalid parameters |
| 401 | Unauthorized — invalid or missing API key |
| 404 | Not found — file, repo, or branch doesn't exist |
| 422 | GitHub API validation error |
| 500 | Server error |
