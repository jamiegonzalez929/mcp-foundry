import { finalizeScore } from './common.js';

export function validateReleaseReadiness({ task, endState, trace }) {
  const milestone = endState.workboard.milestones.find((item) => item.id === 'ms-q2');
  const checklist = endState.drivedocs.docs.find((item) => item.id === 'doc-release-checklist');

  const assertions = [
    { id: 'milestone-ready', passed: milestone.status === 'ready' },
    { id: 'checklist-updated', passed: checklist.body.includes('Ready for release: yes') },
    { id: 'blockers-noted', passed: checklist.body.includes('WB-201') && checklist.body.includes('WB-202') },
  ];

  return finalizeScore(task, trace, assertions);
}
