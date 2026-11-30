import test from "node:test";
import assert from "node:assert/strict";
import {
  getTask,
  submitReport,
  listTaskArtifacts,
  getManifest
} from "../src/store.js";

test("returns the fixed demo task", () => {
  const task = getTask("demo-001");
  assert.equal(task.task_id, "demo-001");
  assert.equal(task.status, "queued");
});

test("rejects unknown task IDs", () => {
  assert.throws(() => getTask("../some/path"), /Unknown task_id/);
});

test("report changes status to report_ready, never approved", () => {
  const result = submitReport("demo-001", "Local test report");
  assert.equal(result.status, "report_ready");
  assert.equal(getTask("demo-001").status, "report_ready");
  assert.notEqual(result.status, "approved");
});

test("rejects empty and oversized reports", () => {
  assert.throws(() => submitReport("demo-001", "   "), /non-empty/);
  assert.throws(() => submitReport("demo-001", "x".repeat(12001)), /12000/);
});

test("returns no artifacts and a fixed demo manifest", () => {
  assert.deepEqual(listTaskArtifacts("demo-001"), []);
  assert.deepEqual(getManifest("demo-001").files, []);
});
