import { containsText } from '../benchmark/utils.js';

export class WorkBoardService {
  constructor(world) {
    this.world = world;
  }

  listIssues() {
    return this.world.getService('workboard').issues;
  }

  searchIssues({ query }) {
    const issues = this.listIssues().filter((issue) => {
      const blob = [issue.id, issue.title, issue.description, issue.status, ...(issue.labels || []), ...(issue.comments || []).map((c) => c.body)].join(' ');
      return containsText(blob, query);
    });
    return { issues };
  }

  getIssue({ issueId }) {
    const issue = this.listIssues().find((item) => item.id === issueId);
    if (!issue) throw new Error(`Issue not found: ${issueId}`);
    return { issue };
  }

  updateIssue({ issueId, patch }) {
    const issue = this.listIssues().find((item) => item.id === issueId);
    if (!issue) throw new Error(`Issue not found: ${issueId}`);
    Object.assign(issue, patch);
    return { issue };
  }

  addComment({ issueId, author = 'agent', body }) {
    const issue = this.listIssues().find((item) => item.id === issueId);
    if (!issue) throw new Error(`Issue not found: ${issueId}`);
    issue.comments ||= [];
    issue.comments.push({ author, body });
    return { issue };
  }

  listMilestones() {
    return this.world.getService('workboard').milestones;
  }

  getMilestone({ milestoneId }) {
    const milestone = this.listMilestones().find((item) => item.id === milestoneId);
    if (!milestone) throw new Error(`Milestone not found: ${milestoneId}`);
    return { milestone };
  }

  updateMilestone({ milestoneId, patch }) {
    const milestone = this.listMilestones().find((item) => item.id === milestoneId);
    if (!milestone) throw new Error(`Milestone not found: ${milestoneId}`);
    Object.assign(milestone, patch);
    return { milestone };
  }
}
