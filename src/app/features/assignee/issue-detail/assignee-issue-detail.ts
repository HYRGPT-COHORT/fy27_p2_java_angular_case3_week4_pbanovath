import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IssueService } from '../../../core/services/issue.service';
import { Issue, STATUS_LABELS, STATUS_OPTIONS, Status } from '../../../core/models/issue.model';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Assignee Issue Detail screen: view issue and update its status. */
@Component({
  selector: 'app-assignee-issue-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './assignee-issue-detail.html',
  styleUrl: './assignee-issue-detail.css',
})
export class AssigneeIssueDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly issueService = inject(IssueService);

  readonly issue = signal<Issue | null>(null);
  readonly selectedStatus = signal<Status | ''>('');
  readonly saving = signal(false);
  readonly serverError = signal<string | null>(null);
  readonly saved = signal(false);

  readonly statuses = STATUS_OPTIONS;
  readonly statusLabels = STATUS_LABELS;

  // Purely presentational helper for the priority badge color in the detail view.
  get priorityClass(): string {
    return `priority-${this.issue()?.priority.toLowerCase() ?? ''}`;
  }

  get statusChanged(): boolean {
    return this.selectedStatus() !== '' && this.selectedStatus() !== this.issue()?.status;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      return;
    }
    this.issueService.getIssueById(id).subscribe((issue) => {
      this.issue.set(issue);
      this.selectedStatus.set(issue.status);
    });
  }

  onStatusChange(status: string): void {
    this.selectedStatus.set(status as Status);
    this.saved.set(false);
  }

  saveUpdates(): void {
    const issue = this.issue();
    if (!issue || !this.statusChanged || this.saving()) {
      return;
    }
    this.saving.set(true);
    this.serverError.set(null);

    this.issueService
      .updateIssue(issue.id, {
        ...issue,
        status: this.selectedStatus() as Status,
        lastUpdated: new Date().toISOString().slice(0, 10),
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.issue.set(updated);
          this.saved.set(true);
        },
        error: (err) => {
          this.saving.set(false);
          this.serverError.set(extractErrorMessage(err, 'Unable to update issue status.'));
        },
      });
  }
}
