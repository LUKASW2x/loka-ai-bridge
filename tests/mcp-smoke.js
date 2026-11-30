import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const expectedTools = [
  "get_task",
  "submit_report",
  "list_task_artifacts",
  "get_manifest",
];

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["src/server.js"],
});

const client = new Client(
  { name: "loka-ai-bridge-smoke-test", version: "0.1.0" },
  { capabilities: {} },
);

try {
  await client.connect(transport);

  const result = await client.listTools();
  const names = result.tools.map((tool) => tool.name);

  console.log("=== MCP CONNECTION ===");
  console.log("Connected to local server over STDIO.");

  console.log("=== TOOLS DISCOVERED ===");
  for (const tool of result.tools) {
    console.log(`- ${tool.name}`);
    console.log(`  Description: ${tool.description ?? "(none)"}`);
    console.log(`  Input schema: ${JSON.stringify(tool.inputSchema)}`);
  }

  const missing = expectedTools.filter((name) => !names.includes(name));
  const unexpected = names.filter((name) => !expectedTools.includes(name));

  if (missing.length || unexpected.length || names.length !== expectedTools.length) {
    console.error("FAIL: MCP tool list does not match the expected four tools.");
    if (missing.length) console.error("Missing:", missing.join(", "));
    if (unexpected.length) console.error("Unexpected:", unexpected.join(", "));
    process.exitCode = 1;
  } else {
    console.log("PASS: All four expected MCP tools are available.");
  }
} catch (error) {
  console.error("FAIL: MCP smoke test could not complete.");
  console.error(error?.stack ?? String(error));
  process.exitCode = 1;
} finally {
  await client.close().catch(() => {});
}
