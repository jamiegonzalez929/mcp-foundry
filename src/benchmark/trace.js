export class Trace {
  constructor(taskId, agentName) {
    this.taskId = taskId;
    this.agentName = agentName;
    this.events = [];
  }

  push(event) {
    this.events.push({ at: new Date().toISOString(), ...event });
  }

  summary() {
    const toolCalls = this.events.filter((event) => event.type === 'tool_call').length;
    return {
      taskId: this.taskId,
      agentName: this.agentName,
      eventCount: this.events.length,
      toolCalls,
      events: this.events,
    };
  }
}
