#!/usr/bin/env node
/**
 * PlutoGIT MCP Server — stdio transport entry point.
 *
 * This is what you reference in AI client config files, e.g.:
 *
 *   Claude Desktop  → command: "node", args: ["/path/to/server/dist/mcp-stdio.js"]
 *   Cursor          → same
 *   Continue.dev    → same
 *
 * The server communicates entirely over stdin/stdout (MCP stdio transport).
 * All log/debug output goes to stderr to avoid polluting the MCP stream.
 */
import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpServer } from "./mcp/server.js";

async function main() {
  const server = createMcpServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
  process.stderr.write("[PlutoGIT] MCP server running on stdio\n");
}

main().catch((err) => {
  process.stderr.write(`[PlutoGIT] Fatal error: ${err.message}\n`);
  process.exit(1);
});
