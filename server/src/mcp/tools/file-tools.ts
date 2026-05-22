import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { pushFile, pushFiles, getFile, deleteFile, listFiles } from "../../github/files.js";

const fileEntrySchema = z.object({
  path: z.string().describe("Repository-relative path, e.g. src/index.ts"),
  content: z.string().describe("File content (UTF-8 text or base64-encoded binary)"),
  encoding: z.enum(["utf-8", "base64"]).optional().default("utf-8").describe("Encoding of content"),
});

/**
 * Register all file-related MCP tools on the given server instance.
 * Tools registered here:
 *   - plutogit_push_file   — push a single file
 *   - plutogit_push_files  — bulk push multiple files in one commit
 *   - plutogit_get_file    — read a file's contents
 *   - plutogit_delete_file — delete a file
 *   - plutogit_list_files  — list files/dirs at a path
 */
export function registerFileTools(server: McpServer): void {
  // ── plutogit_push_file ─────────────────────────────────────────────────────
  server.tool(
    "plutogit_push_file",
    "Push a single file to a GitHub repository. Creates the file if it does not exist; updates it if it does.",
    {
      owner: z.string().describe("GitHub username or organization that owns the repository"),
      repo: z.string().describe("Repository name (without owner prefix)"),
      path: z.string().describe("File path relative to repository root, e.g. src/index.ts"),
      content: z.string().describe("File content — UTF-8 text by default"),
      encoding: z
        .enum(["utf-8", "base64"])
        .optional()
        .default("utf-8")
        .describe("Encoding of content. Use base64 for binary files."),
      message: z.string().describe("Commit message"),
      branch: z
        .string()
        .optional()
        .describe("Target branch. Defaults to the repository's default branch."),
      committer_name: z.string().optional().describe("Override committer display name"),
      committer_email: z.string().optional().describe("Override committer email address"),
    },
    async (args) => {
      const result = await pushFile(
        args.owner,
        args.repo,
        { path: args.path, content: args.content, encoding: args.encoding },
        {
          message: args.message,
          branch: args.branch,
          committerName: args.committer_name,
          committerEmail: args.committer_email,
        }
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Successfully pushed ${args.path} to ${args.owner}/${args.repo}`,
                commit_sha: result.sha,
                commit_url: result.url,
                branch: result.branch,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_push_files ────────────────────────────────────────────────────
  server.tool(
    "plutogit_push_files",
    "Push multiple files to a GitHub repository in a single commit. This is the recommended tool for bulk operations as it creates exactly one commit for all changes.",
    {
      owner: z.string().describe("GitHub username or organization that owns the repository"),
      repo: z.string().describe("Repository name"),
      files: z
        .array(fileEntrySchema)
        .min(1)
        .describe("Array of files to push. Each file has path, content, and optional encoding."),
      message: z.string().describe("Commit message for the entire batch"),
      branch: z.string().optional().describe("Target branch. Defaults to the repository's default branch."),
      committer_name: z.string().optional().describe("Override committer display name"),
      committer_email: z.string().optional().describe("Override committer email address"),
    },
    async (args) => {
      const result = await pushFiles(
        args.owner,
        args.repo,
        args.files.map((f) => ({ path: f.path, content: f.content, encoding: f.encoding })),
        {
          message: args.message,
          branch: args.branch,
          committerName: args.committer_name,
          committerEmail: args.committer_email,
        }
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Successfully pushed ${result.filesChanged} file(s) to ${args.owner}/${args.repo}`,
                files_pushed: args.files.map((f) => f.path),
                commit_sha: result.sha,
                commit_url: result.url,
                branch: result.branch,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_get_file ──────────────────────────────────────────────────────
  server.tool(
    "plutogit_get_file",
    "Read the contents of a file from a GitHub repository.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      path: z.string().describe("File path relative to repository root"),
      branch: z.string().optional().describe("Branch, tag, or commit SHA. Defaults to default branch."),
    },
    async (args) => {
      const result = await getFile(args.owner, args.repo, args.path, args.branch);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                path: args.path,
                content: result.content,
                sha: result.sha,
                size: result.size,
                encoding: result.encoding,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_delete_file ───────────────────────────────────────────────────
  server.tool(
    "plutogit_delete_file",
    "Delete a file from a GitHub repository.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      path: z.string().describe("File path relative to repository root"),
      message: z.string().describe("Commit message for the deletion"),
      branch: z.string().optional().describe("Branch to delete the file from. Defaults to default branch."),
    },
    async (args) => {
      const result = await deleteFile(args.owner, args.repo, args.path, args.message, args.branch);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Successfully deleted ${args.path} from ${args.owner}/${args.repo}`,
                commit_sha: result.sha,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_list_files ────────────────────────────────────────────────────
  server.tool(
    "plutogit_list_files",
    "List files and directories at a given path in a GitHub repository.",
    {
      owner: z.string().describe("Repository owner (user or org)"),
      repo: z.string().describe("Repository name"),
      path: z
        .string()
        .optional()
        .default("")
        .describe("Directory path to list. Defaults to repository root."),
      branch: z.string().optional().describe("Branch to list files from. Defaults to default branch."),
    },
    async (args) => {
      const entries = await listFiles(args.owner, args.repo, args.path, args.branch);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                path: args.path || "/",
                entries,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
