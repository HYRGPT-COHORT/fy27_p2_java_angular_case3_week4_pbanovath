import { Issue } from '../../core/models/issue.model';

/**
 * Filters issues whose summary or description match the given search term as a case-insensitive
 * regular expression. Falls back to returning all issues if the term is not a valid regex.
 */
export function filterIssuesBySearchTerm(issues: Issue[], term: string): Issue[] {
  const trimmed = term.trim();
  if (!trimmed) {
    return issues;
  }
  let regex: RegExp;
  try {
    regex = new RegExp(trimmed, 'i');
  } catch {
    return issues;
  }
  return issues.filter((issue) => regex.test(issue.summary) || regex.test(issue.description));
}
