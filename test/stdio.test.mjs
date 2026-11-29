// Starts dist/index.js over stdio for both protocol eras. No network access.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

for (const [era, versionNegotiation] of [["2025", undefined], ["2026-07-28", { mode: { pin: "2026-07-28" } }]]) {
  test(`the stdio server answers ${era} clients`, async () => {
    const client = new Client({ name: "test", version: "0" }, { versionNegotiation });
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [fileURLToPath(new URL("../dist/index.js", import.meta.url))],
        env: { ABANINJA_API_TOKEN: "test-token", ABANINJA_ACCOUNT_UUID: "00000000-0000-4000-8000-000000000000" },
        stderr: "ignore",
      }),
    );
    try {
      assert.equal((await client.listTools()).tools.length, 6);
      const result = await client.callTool({ name: "abaninja_list_endpoints", arguments: { query: "invoice email" } });
      assert.ok(!result.isError && result.content[0].text.includes("/actions/email"));
    } finally {
      await client.close();
    }
  });
}
