export function finalizeScore(task, trace, assertions) {
  const passed = assertions.filter((item) => item.passed).length;
  const toolCalls = trace.events.filter((event) => event.type === 'tool_call').length;
  const stateScore = assertions.length ? passed / assertions.length : 1;
  const budget = task.toolBudget ?? null;
  const efficiencyPenalty = budget && toolCalls > budget ? Math.min(0.5, (toolCalls - budget) * 0.05) : 0;
  return {
    taskId: task.id,
    success: assertions.every((item) => item.critical !== false ? item.passed : true),
    stateScore: Number(stateScore.toFixed(3)),
    toolCalls,
    efficiencyScore: Number(Math.max(0, 1 - efficiencyPenalty).toFixed(3)),
    assertions,
  };
}
