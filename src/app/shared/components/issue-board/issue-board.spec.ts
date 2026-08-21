import { describe, expect, it } from 'vitest';
import { IssueBoard } from './issue-board';
import { Issue } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';

function makeIssue(overrides: Partial<Issue>): Issue {
  return {
    id: 1,
    assignee: 1,
    createdOn: '2026-01-01',
    lastUpdated: '2026-01-01',
    projectId: 1,
    description: 'desc',
    summary: 'summary',
    priority: 'LOW',
    status: 'OPEN',
    createdBy: 1,
    type: 'TASK',
    ...overrides,
  };
}

const users: UserResponse[] = [
  { userId: 1, name: 'Owner Jack', email: 'jack@example.com', profile: '', role: 'PROJECT_OWNER' },
  { userId: 2, name: 'Hira', email: 'hira@example.com', profile: '', role: 'ASSIGNEE' },
  { userId: 3, name: 'Abhi', email: 'abhi@example.com', profile: '', role: 'ASSIGNEE' },
];

describe('IssueBoard.assigneeOptions', () => {
  it('lists every assignee, including those with no issues yet, and excludes Project Owners', () => {
    const board = new IssueBoard();
    board.users = users;
    board.issues = [makeIssue({ assignee: 2 })]; // only Hira has an issue

    const options = board.assigneeOptions;

    expect(options.map((u) => u.name)).toEqual(['Hira', 'Abhi']);
  });

  it('returns an empty list when there are no assignees', () => {
    const board = new IssueBoard();
    board.users = [users[0]]; // only the Project Owner
    board.issues = [];

    expect(board.assigneeOptions).toEqual([]);
  });
});
