import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerFileTools } from "./tools/file-tools.js";
import { registerRepoTools } from "./tools/repo-tools.js";
import { registerBranchTools } from "./tools/branch-tools.js";

const SERVER_NAME = "plutogit";
const SERVER_VERSION = "1.0.0";

/**
 * Create and configure the PlutoGIT MCP server.
 *
 * This is a plain factory — it does not start transport.
 * Consumers attach transport (stdio, HTTP SSE, etc.) after calling this.
 */
export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Register all tool groups
  registerFileTools(server);
  registerRepoTools(server);
  registerBranchTools(server);

  return server;
}
