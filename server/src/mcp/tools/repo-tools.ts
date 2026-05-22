import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { listRepos, listOrgRepos, getRepo, createRepo, forkRepo, listOrgs } from "../../github/repos.js";
import { verifyToken } from "../../github/client.js";

/**
 * Register all repository-related MCP tools.
 * Tools registered here:
 *   - plutogit_list_repos      — list repos accessible to the token
 *   - plutogit_list_org_repos  — list repos in an organization
 *   - plutogit_get_repo        — get repo metadata
 *   - plutogit_create_repo     — create a new repository
 *   - plutogit_fork_repo       — fork an existing repository
 *   - plutogit_list_orgs       — list organizations for the user
 *   - plutogit_verify_token    — verify GitHub token and list scopes
 */
export function registerRepoTools(server: McpServer): void {
  // ── plutogit_list_repos ────────────────────────────────────────────────────
  server.tool(
    "plutogit_list_repos",
    "List GitHub repositories accessible to the configured token. Supports personal repos and org repos.",
    {
      type: z
        .enum(["all", "owner", "member", "public", "private"])
        .optional()
        .default("all")
        .describe("Filter repositories by type. 'owner' = only repos you own. 'member' = repos you're a member of."),
      sort: z
        .enum(["created", "updated", "pushed", "full_name"])
        .optional()
        .default("updated")
        .describe("Sort order for the repository list"),
      per_page: z.number().int().min(1).max(100).optional().default(30).describe("Number of repos to return (max 100)"),
      page: z.number().int().min(1).optional().default(1).describe("Page number for pagination"),
    },
    async (args) => {
      const repos = await listRepos({ type: args.type, sort: args.sort, perPage: args.per_page, page: args.page });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, count: repos.length, repos }, null, 2),
          },
        ],
      };
    }
  );

  // ── plutogit_list_org_repos ────────────────────────────────────────────────
  server.tool(
    "plutogit_list_org_repos",
    "List repositories belonging to a specific GitHub organization.",
    {
      org: z.string().describe("Organization login name (e.g. 'mycompany')"),
      type: z
        .enum(["all", "public", "private", "forks", "sources", "member"])
        .optional()
        .default("all")
        .describe("Filter repositories by type within the organization"),
      per_page: z.number().int().min(1).max(100).optional().default(30).describe("Number of repos to return (max 100)"),
      page: z.number().int().min(1).optional().default(1).describe("Page number for pagination"),
    },
    async (args) => {
      const repos = await listOrgRepos(args.org, { type: args.type, perPage: args.per_page, page: args.page });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, org: args.org, count: repos.length, repos }, null, 2),
          },
        ],
      };
    }
  );

  // ── plutogit_get_repo ──────────────────────────────────────────────────────
  server.tool(
    "plutogit_get_repo",
    "Get detailed metadata about a specific GitHub repository including default branch, topics, and stats.",
    {
      owner: z.string().describe("Repository owner (user or org login)"),
      repo: z.string().describe("Repository name"),
    },
    async (args) => {
      const repoInfo = await getRepo(args.owner, args.repo);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, repo: repoInfo }, null, 2),
          },
        ],
      };
    }
  );

  // ── plutogit_create_repo ───────────────────────────────────────────────────
  server.tool(
    "plutogit_create_repo",
    [
      "Create a new GitHub repository under the authenticated user or any organization they belong to.",
      "Use the 'org' parameter to create under an organization (e.g. org: 'mycompany').",
      "Always set auto_init: true so the repo has a default branch and bulk pushes work immediately.",
      "Common gitignore_template values: Node, Python, Go, Rust, Java, Ruby, Swift, Kotlin.",
      "Common license_template values: mit, apache-2.0, gpl-3.0, bsd-2-clause, unlicense.",
    ].join(" "),
    {
      name: z.string().describe("Repository name. Only letters, numbers, hyphens, underscores, and periods."),
      description: z.string().optional().describe("Short description shown on the repository page"),
      private: z.boolean().optional().default(false).describe("true = private repo, false = public repo"),
      org: z
        .string()
        .optional()
        .describe(
          "Organization login to create the repo under (e.g. 'mycompany'). " +
          "Omit to create under the authenticated user's personal account. " +
          "The token must have repo scope and you must be an org member with create-repo permission."
        ),
      auto_init: z
        .boolean()
        .optional()
        .default(true)
        .describe(
          "Initialize with a README. Strongly recommended — without this the repo has no commits " +
          "and plutogit_push_files will fail because there is no branch to push to."
        ),
      gitignore_template: z.string().optional().describe(
        "Language .gitignore template name. Examples: Node, Python, Go, Rust, Java, Ruby, Swift, Kotlin, C++, C#, PHP, Terraform."
      ),
      license_template: z.string().optional().describe(
        "SPDX license identifier. Examples: mit, apache-2.0, gpl-3.0, bsd-2-clause, bsd-3-clause, unlicense, agpl-3.0."
      ),
    },
    async (args) => {
      const repoInfo = await createRepo({
        name: args.name,
        description: args.description,
        isPrivate: args.private,
        org: args.org,
        autoInit: args.auto_init,
        gitignoreTemplate: args.gitignore_template,
        licenseTemplate: args.license_template,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Repository ${repoInfo.fullName} created successfully`,
                repo: repoInfo,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_fork_repo ─────────────────────────────────────────────────────
  server.tool(
    "plutogit_fork_repo",
    "Fork a GitHub repository to your account or an organization.",
    {
      owner: z.string().describe("Current owner of the repository to fork"),
      repo: z.string().describe("Repository name to fork"),
      org: z
        .string()
        .optional()
        .describe("Fork into this organization instead of your personal account"),
    },
    async (args) => {
      const repoInfo = await forkRepo(args.owner, args.repo, args.org);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Forked ${args.owner}/${args.repo} to ${repoInfo.fullName}`,
                repo: repoInfo,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── plutogit_list_orgs ─────────────────────────────────────────────────────
  server.tool(
    "plutogit_list_orgs",
    "List all GitHub organizations the authenticated user belongs to. " +
    "Call this first to discover available org logins before calling plutogit_create_repo with an org, " +
    "or plutogit_list_org_repos to browse an org's repositories.",
    {},
    async () => {
      const orgs = await listOrgs();

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, count: orgs.length, orgs }, null, 2),
          },
        ],
      };
    }
  );

  // ── plutogit_verify_token ──────────────────────────────────────────────────
  server.tool(
    "plutogit_verify_token",
    "Verify the configured GitHub token and return the authenticated user login and token scopes. Use this to confirm PlutoGIT is correctly configured.",
    {},
    async () => {
      const token = process.env.GITHUB_TOKEN;
      if (!token) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ success: false, error: "GITHUB_TOKEN is not configured" }, null, 2),
            },
          ],
        };
      }

      const info = await verifyToken(token);

      const missingScopes: string[] = [];
      if (!info.scopes.includes("repo")) missingScopes.push("repo");
      if (!info.scopes.some((s) => s === "public_repo" || s === "repo")) {
        missingScopes.push("public_repo (or repo)");
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                login: info.login,
                scopes: info.scopes,
                warnings:
                  missingScopes.length > 0
                    ? [`Missing recommended scopes: ${missingScopes.join(", ")}`]
                    : [],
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
