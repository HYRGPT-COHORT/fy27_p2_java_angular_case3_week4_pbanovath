import { describe, expect, it } from 'vitest';
import { Issue } from '../../core/models/issue.model';
import { filterIssuesBySearchTerm } from './issue-search.util';

function makeIssue(overrides: Partial<Issue>): Issue {
  return {
    id: 1,
    assignee: 1,
    createdOn: '2026-01-01',
    lastUpdated: '2026-01-01',
    projectId: 1,
    description: 'default description',
    summary: 'default summary',
    priority: 'LOW',
    status: 'OPEN',
    createdBy: 1,
    type: 'TASK',
    ...overrides,
  };
}

describe('filterIssuesBySearchTerm', () => {
  const issues: Issue[] = [
    makeIssue({ id: 1, summary: 'Add delivery time estimation', description: 'shipment ETA' }),
    makeIssue({ id: 2, summary: 'Fix login button', description: 'button does not respond' }),
  ];

  it('returns all issues when the term is blank', () => {
    expect(filterIssuesBySearchTerm(issues, '')).toEqual(issues);
    expect(filterIssuesBySearchTerm(issues, '   ')).toEqual(issues);
  });

  it('matches on summary, case-insensitively', () => {
    expect(filterIssuesBySearchTerm(issues, 'DELIVERY')).toEqual([issues[0]]);
  });

  it('matches on description', () => {
    expect(filterIssuesBySearchTerm(issues, 'shipment')).toEqual([issues[0]]);
  });

  it('supports partial regex matches', () => {
    expect(filterIssuesBySearchTerm(issues, 'log(in|out)')).toEqual([issues[1]]);
  });

  it('returns an empty array when nothing matches', () => {
    expect(filterIssuesBySearchTerm(issues, 'nonexistent-term')).toEqual([]);
  });

  it('falls back to returning all issues for an invalid regex instead of throwing', () => {
    expect(() => filterIssuesBySearchTerm(issues, '[unterminated')).not.toThrow();
    expect(filterIssuesBySearchTerm(issues, '[unterminated')).toEqual(issues);
  });
});
