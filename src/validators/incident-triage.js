import { finalizeScore } from './common.js';

export function validateIncidentTriage({ task, endState, trace }) {
  const issue = endState.workboard.issues.find((item) => item.id === 'WB-101');
  const thread = endState.mailcal.threads.find((item) => item.id === 'thread-ops-1');

  const assertions = [
    { id: 'severity-set', passed: issue.severity === 'high' },
    { id: 'investigating-status', passed: issue.status === 'investigating' },
    { id: 'incident-label-added', passed: (issue.labels || []).includes('incident') },
    { id: 'tracker-comment-added', passed: (issue.comments || []).some((c) => c.body.includes('Stakeholders notified')) },
    { id: 'stakeholder-email-sent', passed: thread.messages.some((m) => Array.isArray(m.to) && m.to.includes('stakeholders@acme.local') && m.body.includes('WB-101')) },
  ];

  return finalizeScore(task, trace, assertions);
}
