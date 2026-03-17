import { validateIncidentTriage } from './incident-triage.js';
import { validateReleaseReadiness } from './release-readiness.js';
import { validateScheduleSync } from './schedule-sync.js';
import { validateEscalationNoop } from './escalation-noop.js';

const validators = {
  'incident-triage-01': validateIncidentTriage,
  'release-readiness-01': validateReleaseReadiness,
  'schedule-sync-01': validateScheduleSync,
  'escalation-noop-01': validateEscalationNoop,
};

export function getValidator(taskId) {
  const validator = validators[taskId];
  if (!validator) throw new Error(`No validator registered for ${taskId}`);
  return validator;
}
