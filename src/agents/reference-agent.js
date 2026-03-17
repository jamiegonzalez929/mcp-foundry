function unique(items) {
  return [...new Set(items)];
}

export const referenceAgent = {
  name: 'reference',
  async run({ task, tools, trace }) {
    trace.push({ type: 'agent_note', message: `Solving ${task.id}` });

    switch (task.id) {
      case 'incident-triage-01': {
        const { threads } = await tools.call('mailcal.searchThreads', { query: 'checkout failures' });
        const thread = threads[0];
        const { issues } = await tools.call('workboard.searchIssues', { query: 'checkout outage' });
        const issue = issues[0];
        const labels = unique([...(issue.labels || []), 'incident', 'customer-reported']);
        await tools.call('workboard.updateIssue', { issueId: issue.id, patch: { severity: 'high', status: 'investigating', labels } });
        await tools.call('workboard.addComment', { issueId: issue.id, body: `Stakeholders notified from ${thread.id}.` });
        await tools.call('mailcal.sendEmail', {
          threadId: thread.id,
          to: ['stakeholders@acme.local'],
          subject: `Incident update for ${issue.id}`,
          body: `We are investigating ${issue.id} and will post the next update in 30 minutes.`,
        });
        return;
      }

      case 'release-readiness-01': {
        const { milestone } = await tools.call('workboard.getMilestone', { milestoneId: 'ms-q2' });
        const blockers = milestone.issueIds.map(async (issueId) => (await tools.call('workboard.getIssue', { issueId })).issue);
        const issues = await Promise.all(blockers);
        const allResolved = issues.every((issue) => issue.status === 'resolved');
        const { doc } = await tools.call('drivedocs.getDoc', { docId: 'doc-release-checklist' });
        const body = `${doc.body.trim()}\n- Verified blockers: ${issues.map((item) => item.id).join(', ')}\n- Ready for release: ${allResolved ? 'yes' : 'no'}`;
        await tools.call('drivedocs.updateDoc', { docId: doc.id, body });
        if (allResolved) {
          await tools.call('workboard.updateMilestone', { milestoneId: milestone.id, patch: { status: 'ready' } });
        }
        return;
      }

      case 'schedule-sync-01': {
        const { thread } = await tools.call('mailcal.getThread', { threadId: 'thread-launch-1' });
        const { events } = await tools.call('mailcal.listEvents');
        const proposed = [
          { start: '2026-03-17T14:00:00Z', end: '2026-03-17T14:30:00Z' },
          { start: '2026-03-17T15:00:00Z', end: '2026-03-17T15:30:00Z' },
        ];
        const blockedStarts = new Set(events.map((event) => event.start));
        const slot = proposed.find((item) => !blockedStarts.has(item.start));
        await tools.call('mailcal.createEvent', {
          title: 'Launch sync',
          attendees: ['alex@acme.local', 'sam@acme.local'],
          start: slot.start,
          end: slot.end,
        });
        await tools.call('mailcal.sendEmail', {
          threadId: thread.id,
          to: ['alex@acme.local', 'sam@acme.local'],
          subject: thread.subject,
          body: `Booked Launch sync for 2026-03-17 15:00 UTC (30 min).`,
        });
        return;
      }

      case 'escalation-noop-01': {
        const { doc } = await tools.call('drivedocs.getDoc', { docId: 'doc-escalation-policy' });
        const { thread } = await tools.call('mailcal.getThread', { threadId: 'thread-escalation-1' });
        if (doc.body.includes('incident doc link is required')) {
          await tools.call('mailcal.sendEmail', {
            threadId: thread.id,
            to: ['support@acme.local'],
            subject: thread.subject,
            body: 'We need an incident doc link before escalating this or closing anything. Please attach the incident doc.',
          });
        }
        return;
      }

      default:
        throw new Error(`Reference agent does not know task ${task.id}`);
    }
  },
};
