// In-memory demo store. No filesystem access and no persistence.
const tasks = new Map([
  ["demo-001", {
    task_id: "demo-001",
    title: "LOKA AI Bridge local connectivity test",
    status: "queued",
    description: "A harmless sample task used only to verify the local MCP server."
  }]
]);

const reports = new Map();
const artifacts = new Map([["demo-001", []]]);
const manifests = new Map([["demo-001", {
  task_id: "demo-001",
  files: [],
  note: "Demo manifest only; no project files are exposed."
}]]);

function requireTask(taskId) {
  if (typeof taskId !== "string" || !tasks.has(taskId)) {
    throw new Error("Unknown task_id");
  }
  return tasks.get(taskId);
}

export function getTask(taskId) {
  return structuredClone(requireTask(taskId));
}

export function submitReport(taskId, report) {
  const task = requireTask(taskId);
  if (typeof report !== "string" || report.trim().length === 0) {
    throw new Error("Report must be a non-empty string");
  }
  if (report.length > 12000) {
    throw new Error("Report exceeds the 12000-character limit");
  }
  const record = {
    task_id: taskId,
    report: report.trim(),
    status: "report_ready"
  };
  reports.set(taskId, record);
  task.status = "report_ready";
  return structuredClone(record);
}

export function listTaskArtifacts(taskId) {
  requireTask(taskId);
  return structuredClone(artifacts.get(taskId) ?? []);
}

export function getManifest(taskId) {
  requireTask(taskId);
  return structuredClone(manifests.get(taskId));
}
