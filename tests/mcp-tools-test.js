import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const TASK_ID = "demo-001";
const TEST_REPORT =
  "LOKA AI Bridge local MCP test report: tool invocation succeeded. " +
  "This is temporary in-memory demo data only; no project files were accessed.";

function printResult(label, result) {
  console.log(`=== ${label} ===`);
  if (result?.isError) {
    console.error("Tool returned isError=true");
    console.error(JSON.stringify(result, null, 2));
    process.exitCode = 1;
    return;
  }
  for (const item of result?.content ?? []) {
    if (item.type === "text") {
      console.log(item.text);
    } else {
      console.log(JSON.stringify(item));
    }
  }
}

function resultText(result) {
  return (result?.content ?? [])
    .filter((item) => item.type === "text")
    .map((item) => item.text)
    .join("\n");
}

function assertNoToolError(label, result) {
  if (!result || result.isError) {
    throw new Error(`${label} failed or returned isError=true`);
  }
}

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["src/server.js"],
});

const client = new Client(
  { name: "loka-ai-bridge-tool-test", version: "0.1.0" },
  { capabilities: {} },
);

try {
  await client.connect(transport);
  console.log("PASS: Connected to local MCP server over STDIO.");

  const listed = await client.listTools();
  const expected = [
    "get_task",
    "submit_report",
    "list_task_artifacts",
    "get_manifest",
  ];
  const names = listed.tools.map((tool) => tool.name);
  if (expected.some((name) => !names.includes(name)) || names.length !== 4) {
    throw new Error(`Unexpected MCP tools: ${names.join(", ")}`);
  }
  console.log("PASS: Exactly four expected tools are available.");

  const taskBefore = await client.callTool({
    name: "get_task",
    arguments: { task_id: TASK_ID },
  });
  assertNoToolError("get_task", taskBefore);
  printResult("GET TASK — BEFORE REPORT", taskBefore);

  const artifacts = await client.callTool({
    name: "list_task_artifacts",
    arguments: { task_id: TASK_ID },
  });
  assertNoToolError("list_task_artifacts", artifacts);
  printResult("LIST TASK ARTIFACTS", artifacts);

  const manifest = await client.callTool({
    name: "get_manifest",
    arguments: { task_id: TASK_ID },
  });
  assertNoToolError("get_manifest", manifest);
  printResult("GET MANIFEST", manifest);

  const submitted = await client.callTool({
    name: "submit_report",
    arguments: { task_id: TASK_ID, report: TEST_REPORT },
  });
  assertNoToolError("submit_report", submitted);
  printResult("SUBMIT DEMO REPORT", submitted);

  const taskAfter = await client.callTool({
    name: "get_task",
    arguments: { task_id: TASK_ID },
  });
  assertNoToolError("get_task after submit_report", taskAfter);
  printResult("GET TASK — AFTER REPORT", taskAfter);

  const afterText = resultText(taskAfter);
  const reportText = resultText(submitted);
  const combined = `${afterText}\n${reportText}`;

  if (!/report_ready/.test(combined)) {
    throw new Error(
      "Could not confirm report_ready in the tool response. Review the printed output."
    );
  }
  if (/"status"\s*:\s*"approved"/.test(combined)) {
    throw new Error("Safety check failed: task unexpectedly became approved.");
  }

  console.log("PASS: Report submission reached report_ready.");
  console.log("PASS: No automatic approval was detected.");
  console.log("NOTE: All changes were in-memory demo data and disappear when this test process exits.");
} catch (error) {
  console.error("FAIL: MCP tool invocation test did not complete.");
  console.error(error?.stack ?? String(error));
  process.exitCode = 1;
} finally {
  await client.close().catch(() => {});
}
