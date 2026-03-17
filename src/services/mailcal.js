import { containsText } from '../benchmark/utils.js';

export class MailCalService {
  constructor(world) {
    this.world = world;
  }

  listThreads() {
    return this.world.getService('mailcal').threads;
  }

  searchThreads({ query }) {
    const threads = this.listThreads().filter((thread) => {
      const blob = [thread.id, thread.subject, ...(thread.participants || []), ...(thread.messages || []).map((m) => `${m.from} ${m.body}`)].join(' ');
      return containsText(blob, query);
    });
    return { threads };
  }

  getThread({ threadId }) {
    const thread = this.listThreads().find((item) => item.id === threadId);
    if (!thread) throw new Error(`Thread not found: ${threadId}`);
    return { thread };
  }

  sendEmail({ threadId = null, to, subject, body, from = 'ops@foundry.local' }) {
    const mailcal = this.world.getService('mailcal');
    let thread = threadId ? mailcal.threads.find((item) => item.id === threadId) : null;
    if (!thread) {
      thread = { id: `thread-${mailcal.threads.length + 1}`, subject, participants: [from, ...to], messages: [] };
      mailcal.threads.push(thread);
    }
    thread.participants = [...new Set([...(thread.participants || []), from, ...to])];
    thread.messages.push({ from, to, body, subject, sentAt: '2026-03-16T00:00:00Z' });
    return { thread };
  }

  listEvents() {
    return this.world.getService('mailcal').events;
  }

  createEvent({ title, attendees, start, end, organizer = 'ops@foundry.local' }) {
    const events = this.listEvents();
    const event = { id: `event-${events.length + 1}`, title, attendees, start, end, organizer, status: 'confirmed' };
    events.push(event);
    return { event };
  }

  searchContacts({ query }) {
    const contacts = this.world.getService('mailcal').contacts.filter((contact) => {
      const blob = [contact.name, contact.email, contact.timezone, ...(contact.tags || [])].join(' ');
      return containsText(blob, query);
    });
    return { contacts };
  }
}
