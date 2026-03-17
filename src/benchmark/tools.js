import { WorkBoardService } from '../services/workboard.js';
import { MailCalService } from '../services/mailcal.js';
import { DriveDocsService } from '../services/drivedocs.js';

export function createToolRuntime(world, trace) {
  const workboard = new WorkBoardService(world);
  const mailcal = new MailCalService(world);
  const drivedocs = new DriveDocsService(world);

  const tools = {
    'workboard.searchIssues': (args) => workboard.searchIssues(args),
    'workboard.getIssue': (args) => workboard.getIssue(args),
    'workboard.updateIssue': (args) => workboard.updateIssue(args),
    'workboard.addComment': (args) => workboard.addComment(args),
    'workboard.getMilestone': (args) => workboard.getMilestone(args),
    'workboard.updateMilestone': (args) => workboard.updateMilestone(args),
    'mailcal.searchThreads': (args) => mailcal.searchThreads(args),
    'mailcal.getThread': (args) => mailcal.getThread(args),
    'mailcal.sendEmail': (args) => mailcal.sendEmail(args),
    'mailcal.listEvents': () => ({ events: mailcal.listEvents() }),
    'mailcal.createEvent': (args) => mailcal.createEvent(args),
    'mailcal.searchContacts': (args) => mailcal.searchContacts(args),
    'drivedocs.searchDocs': (args) => drivedocs.searchDocs(args),
    'drivedocs.getDoc': (args) => drivedocs.getDoc(args),
    'drivedocs.updateDoc': (args) => drivedocs.updateDoc(args),
    'drivedocs.appendDocSection': (args) => drivedocs.appendDocSection(args),
  };

  return {
    names: Object.keys(tools),
    async call(name, args = {}) {
      const fn = tools[name];
      if (!fn) throw new Error(`Unknown tool: ${name}`);
      trace.push({ type: 'tool_call', tool: name, args });
      const result = await fn(args);
      trace.push({ type: 'tool_result', tool: name, result });
      return result;
    },
  };
}
