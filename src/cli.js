#!/usr/bin/env node
import { listTasks, loadTask } from './benchmark/tasks.js';
import { runTask } from './benchmark/runner.js';
import { referenceAgent } from './agents/reference-agent.js';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) args[key] = true;
      else {
        args[key] = next;
        i += 1;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = args._[0] || 'list';

  if (command === 'list') {
    for (const task of listTasks()) {
      console.log(`${task.id}\t${task.category}\t${task.title}`);
    }
    return;
  }

  if (command !== 'run') {
    throw new Error(`Unknown command: ${command}`);
  }

  const agent = referenceAgent;
  const tasks = args.all ? listTasks() : [loadTask(args.task || 'incident-triage-01')];
  const results = [];

  for (const task of tasks) {
    const result = await runTask({ task, agent });
    results.push({
      taskId: task.id,
      runId: result.runId,
      runDir: result.runDir,
      ...result.score,
    });
  }

  if (args.json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  for (const result of results) {
    console.log(`${result.taskId}: ${result.success ? 'PASS' : 'FAIL'} | state=${result.stateScore} | tools=${result.toolCalls} | run=${result.runId}`);
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
