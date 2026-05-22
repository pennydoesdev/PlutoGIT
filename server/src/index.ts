#!/usr/bin/env node
/**
 * PlutoGIT — REST API Server entry point.
 *
 * Starts the Express REST API on the configured port.
 * For the MCP stdio server, run `mcp-stdio.ts` instead.
 */
import "dotenv/config";
import { getConfig } from "./config.js";
import { createApiServer } from "./api/server.js";

const config = getConfig();
const app = createApiServer(config);

app.listen(config.port, config.host, () => {
  console.log(`[PlutoGIT] REST API running at http://${config.host}:${config.port}`);
  console.log(`[PlutoGIT] Health check: http://${config.host}:${config.port}/health`);
});
