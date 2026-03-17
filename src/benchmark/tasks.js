import path from 'path';
import { repoRoot, readJson } from './utils.js';

const TASK_DIR = path.join(repoRoot(), 'data', 'tasks');
const SNAPSHOT_DIR = path.join(repoRoot(), 'data', 'snapshots');

export function loadTask(taskId) {
  const task = readJson(path.join(TASK_DIR, `${taskId}.json`));
  const snapshot = readJson(path.join(SNAPSHOT_DIR, `${task.snapshot}.json`));
  return { ...task, snapshotState: snapshot };
}

export function listTasks() {
  return ['incident-triage-01', 'release-readiness-01', 'schedule-sync-01', 'escalation-noop-01'].map(loadTask);
}
