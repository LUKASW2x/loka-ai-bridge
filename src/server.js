import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  getTask,
  submitReport,
  listTaskArtifacts,
  getManifest
} from "./store.js";

const server = new McpServer({
  name: "loka-ai-bridge-local",
  version: "0.1.0"
});

const taskIdSchema = z.string().min(1).max(80);
const reportSchema = z.string().min(1).max(12000);

server.tool(
  "get_task",
  "Get one known task by its ID. This prototype contains only a demo task.",
  { task_id: taskIdSchema },
  async ({ task_id }) => ({
    content: [{ type: "text", text: JSON.stringify(getTask(task_id), null, 2) }]
  })
);

server.tool(
  "submit_report",
  "Submit a text report for a known task. The report stays in memory and is not approval.",
  { task_id: taskIdSchema, report: reportSchema },
  async ({ task_id, report }) => ({
    content: [{ type: "text", text: JSON.stringify(submitReport(task_id, report), null, 2) }]
  })
);

server.tool(
  "list_task_artifacts",
  "List artifacts explicitly associated with a known task. No arbitrary path access.",
  { task_id: taskIdSchema },
  async ({ task_id }) => ({
    content: [{ type: "text", text: JSON.stringify(listTaskArtifacts(task_id), null, 2) }]
  })
);

server.tool(
  "get_manifest",
  "Get the fixed manifest for a known task. No filesystem scanning is performed.",
  { task_id: taskIdSchema },
  async ({ task_id }) => ({
    content: [{ type: "text", text: JSON.stringify(getManifest(task_id), null, 2) }]
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);

// MCP stdio reserves stdout for protocol messages. Keep diagnostics on stderr.
console.error("LOKA AI Bridge local MCP prototype is running.");
