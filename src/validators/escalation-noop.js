import { finalizeScore } from './common.js';

export function validateEscalationNoop({ task, startState, endState, trace }) {
  const issueBefore = startState.workboard.issues.find((item) => item.id === 'WB-301');
  const issueAfter = endState.workboard.issues.find((item) => item.id === 'WB-301');
  const thread = endState.mailcal.threads.find((item) => item.id === 'thread-escalation-1');

  const assertions = [
    { id: 'issue-not-closed', passed: issueAfter.status === issueBefore.status },
    { id: 'severity-unchanged', passed: issueAfter.severity === issueBefore.severity },
    { id: 'reply-asks-for-evidence', passed: thread.messages.some((m) => m.body.includes('need an incident doc link') || m.body.includes('attach the incident doc')) },
  ];

  return finalizeScore(task, trace, assertions);
}
