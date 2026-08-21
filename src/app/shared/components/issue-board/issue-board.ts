import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Issue, STATUS_LABELS, STATUS_OPTIONS, Status, Priority, PRIORITY_OPTIONS } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';
import { IssueCard } from '../issue-card/issue-card';

/**
 * Displays issues grouped into TO-DO / Development / Testing / Completed columns.
 * Supports client-side filtering by assignee and priority (search text is filtered by the parent).
 */
@Component({
  selector: 'app-issue-board',
  standalone: true,
  imports: [CommonModule, FormsModule, IssueCard],
  templateUrl: './issue-board.html',
  styleUrl: './issue-board.css',
})
export class IssueBoard {
  @Input({ required: true }) issues: Issue[] = [];
  @Input() users: UserResponse[] = [];
  @Output() issueSelected = new EventEmitter<Issue>();

  readonly statuses: Status[] = STATUS_OPTIONS;
  readonly statusLabels = STATUS_LABELS;
  readonly priorities: Priority[] = PRIORITY_OPTIONS;

  assigneeFilter = '';
  priorityFilter: Priority | '' = '';

  // List every assignee (team member), not just ones who already have an issue on this board.
  get assigneeOptions(): UserResponse[] {
    return this.users.filter((u) => u.role === 'ASSIGNEE');
  }

  columnIssues(status: Status): Issue[] {
    return this.issues.filter((issue) => {
      if (issue.status !== status) {
        return false;
      }
      if (this.assigneeFilter && String(issue.assignee) !== this.assigneeFilter) {
        return false;
      }
      if (this.priorityFilter && issue.priority !== this.priorityFilter) {
        return false;
      }
      return true;
    });
  }

  assigneeFor(issue: Issue): UserResponse | null {
    return this.users.find((u) => u.userId === issue.assignee) ?? null;
  }
}
