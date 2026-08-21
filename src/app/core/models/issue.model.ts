/** Priority values, matching backend `Priority` enum. */
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

/** Status values, matching backend `Status` enum. Mapped to UI columns in dashboards. */
export type Status = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

/** Issue type values, matching backend `IssueType` enum. */
export type IssueType = 'BUG' | 'FEATURE' | 'TASK';

/** Issue entity as returned/consumed directly by issue-service. */
export interface Issue {
  id: number;
  assignee: number;
  createdOn: string;
  lastUpdated: string;
  projectId: number;
  description: string;
  summary: string;
  priority: Priority;
  status: Status;
  createdBy: number;
  sprint?: string;
  storyPoint?: number;
  tags?: string;
  type: IssueType;
}

/** Maps a backend Status to the UI board column label. */
export const STATUS_LABELS: Record<Status, string> = {
  OPEN: 'To-Do',
  IN_PROGRESS: 'Development',
  RESOLVED: 'Testing',
  CLOSED: 'Completed',
};

export const STATUS_OPTIONS: Status[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const PRIORITY_OPTIONS: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const TYPE_OPTIONS: IssueType[] = ['BUG', 'TASK', 'FEATURE'];
