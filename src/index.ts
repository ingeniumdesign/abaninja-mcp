// Entry point: reads the configuration, registers the tools and serves MCP over stdio.

import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { AbaNinjaClient, loadConfig } from "./abaninja.js";
import { registerTools } from "./tools.js";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(`abaninja-mcp: ${(error as Error).message}`);
  process.exit(1);
}
const client = new AbaNinjaClient(config);
// serveStdio serves both 2025-era clients and the 2026-07-28 protocol revision.
serveStdio(() => {
  const server = new McpServer({ name: "abaninja-mcp", version });
  registerTools(server, client);
  return server;
});
console.error(`abaninja-mcp ${version} running in ${config.mode} mode`);
