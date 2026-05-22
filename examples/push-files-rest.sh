#!/usr/bin/env bash
# Example: push multiple files to GitHub using the PlutoGIT REST API
# Requires: curl, jq

PLUTOGIT_URL="http://localhost:3001"
API_KEY="your_api_secret_here"
OWNER="your-github-username"
REPO="your-repo-name"
BRANCH="main"

curl -s -X POST "${PLUTOGIT_URL}/api/files/push-bulk" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ${API_KEY}" \
  -d '{
    "owner": "'"${OWNER}"'",
    "repo": "'"${REPO}"'",
    "branch": "'"${BRANCH}"'",
    "message": "feat: add files via PlutoGIT REST API",
    "files": [
      {
        "path": "src/hello.ts",
        "content": "console.log(\"Hello from PlutoGIT!\");\n",
        "encoding": "utf-8"
      },
      {
        "path": "README.md",
        "content": "# My Project\n\nFiles pushed via PlutoGIT.\n",
        "encoding": "utf-8"
      }
    ]
  }' | jq .
