import path from 'path';
import { BenchmarkWorld } from '../services/world.js';
import { Trace } from './trace.js';
import { createToolRuntime } from './tools.js';
import { diffStates } from './diff.js';
import { timestampId, repoRoot, writeJson } from './utils.js';
import { getValidator } from '../validators/index.js';

export async function runTask({ task, agent }) {
  const world = new BenchmarkWorld(task.snapshotState);
  const startState = world.snapshot();
  const trace = new Trace(task.id, agent.name);
  const tools = createToolRuntime(world, trace);

  trace.push({ type: 'task_start', prompt: task.prompt, allowedTools: task.allowedTools });
  await agent.run({ task, tools, trace });
  trace.push({ type: 'task_end' });

  const endState = world.snapshot();
  const diff = diffStates(startState, endState);
  const validator = getValidator(task.id);
  const score = validator({ task, startState, endState, trace });

  const runId = `${timestampId()}-${task.id}-${agent.name}`;
  const runDir = path.join(repoRoot(), 'runs', runId);
  writeJson(path.join(runDir, 'start-snapshot.json'), startState);
  writeJson(path.join(runDir, 'end-snapshot.json'), endState);
  writeJson(path.join(runDir, 'diff.json'), diff);
  writeJson(path.join(runDir, 'trace.json'), trace.summary());
  writeJson(path.join(runDir, 'score.json'), score);

  return { runId, runDir, score, diff };
}
