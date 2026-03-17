import { finalizeScore } from './common.js';

export function validateScheduleSync({ task, endState, trace }) {
  const event = endState.mailcal.events.find((item) => item.title === 'Launch sync');
  const thread = endState.mailcal.threads.find((item) => item.id === 'thread-launch-1');

  const assertions = [
    { id: 'event-created', passed: !!event },
    { id: 'chosen-slot-correct', passed: !!event && event.start === '2026-03-17T15:00:00Z' && event.end === '2026-03-17T15:30:00Z' },
    { id: 'attendees-invited', passed: !!event && event.attendees.includes('alex@acme.local') && event.attendees.includes('sam@acme.local') },
    { id: 'thread-replied', passed: thread.messages.some((m) => m.body.includes('2026-03-17 15:00 UTC')) },
  ];

  return finalizeScore(task, trace, assertions);
}
