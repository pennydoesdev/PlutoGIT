import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { listBranches, createBranch, deleteBranch, listCommits, getCommit } from "../../github/repos.js";

/**
 * Register all branch and commit MCP tools.
 * Tools registered here:
 *   - plutogit_list_branches  — list all branches in a repo
 *   - plutogit_create_branch  — create a new branch
 *   - plutogit_delete_branch  — delete a branch
 *   - plutogit_list_commits   — list commits on a branch
 *   - plutogit_get_commit     — get details of a specific commit
 */
export function registerBranchTools(server: McpServer): void {
  // ── plutogit_list_branches ─────────────────────────────────────────────────
  server.tool(
    "plutogit_list_branches",
    "List all branches in a GitHub repository.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
    },
    async (args) => {
      const branches = await listBranches(args.owner, args.repo);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { success: true, count: branches.length, branches },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_create_branch ─────────────────────────────────────────────────
  server.tool(
    "plutogit_create_branch",
    "Create a new branch in a GitHub repository. Branches off from the specified source branch or the repository default branch.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      name: z.string().describe("Name for the new branch"),
      from_branch: z
        .string()
        .optional()
        .describe("Branch to create from. Defaults to the repository's default branch."),
    },
    async (args) => {
      const branch = await createBranch(args.owner, args.repo, args.name, args.from_branch);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Branch '${args.name}' created in ${args.owner}/${args.repo}`,
                branch,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_delete_branch ─────────────────────────────────────────────────
  server.tool(
    "plutogit_delete_branch",
    "Delete a branch from a GitHub repository. Cannot delete protected branches.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      name: z.string().describe("Branch name to delete"),
    },
    async (args) => {
      await deleteBranch(args.owner, args.repo, args.name);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Branch '${args.name}' deleted from ${args.owner}/${args.repo}`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_list_commits ──────────────────────────────────────────────────
  server.tool(
    "plutogit_list_commits",
    "List commit history for a repository branch, optionally filtered to a specific file path.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      branch: z
        .string()
        .optional()
        .describe("Branch to list commits from. Defaults to default branch."),
      path: z
        .string()
        .optional()
        .describe("Filter commits to only those that touched this file path"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(100)
        .optional()
        .default(20)
        .describe("Maximum number of commits to return (max 100)"),
    },
    async (args) => {
      const commits = await listCommits(args.owner, args.repo, {
        branch: args.branch,
        path: args.path,
        limit: args.limit,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, count: commits.length, commits }, null, 2),
          },
        ],
      };
    }
  );

  // ── plutogit_get_commit ────────────────────────────────────────────────────
  server.tool(
    "plutogit_get_commit",
    "Get the details of a specific commit including the list of files changed.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      sha: z.string().describe("Full or abbreviated commit SHA"),
    },
    async (args) => {
      const commit = await getCommit(args.owner, args.repo, args.sha);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, commit }, null, 2),
          },
        ],
      };
    }
  );
}
