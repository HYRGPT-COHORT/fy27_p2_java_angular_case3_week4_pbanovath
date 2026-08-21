import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssueService } from '../../../core/services/issue.service';
import { UserService } from '../../../core/services/user.service';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { Issue, PRIORITY_OPTIONS, STATUS_LABELS, STATUS_OPTIONS, TYPE_OPTIONS } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';
import { ProjectResponse } from '../../../core/models/project.model';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Issue Detail screen for Project Owners, with an inline Edit Issue form (Reactive Forms). */
@Component({
  selector: 'app-owner-issue-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './owner-issue-detail.html',
  styleUrl: './owner-issue-detail.css',
})
export class OwnerIssueDetail implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly issueService = inject(IssueService);
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);
  private readonly auth = inject(AuthService);

  readonly issue = signal<Issue | null>(null);
  readonly editing = signal(false);
  readonly submitting = signal(false);
  readonly serverError = signal<string | null>(null);
  readonly assigneeName = signal('');
  readonly projects = signal<ProjectResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);

  readonly priorities = PRIORITY_OPTIONS;
  readonly statuses = STATUS_OPTIONS;
  readonly types = TYPE_OPTIONS;
  readonly statusLabels = STATUS_LABELS;

  // Purely presentational helpers for badge coloring in the read-only detail view.
  get priorityClass(): string {
    return `priority-${this.issue()?.priority.toLowerCase() ?? ''}`;
  }

  get statusClass(): string {
    return this.issue()?.status ?? '';
  }

  readonly form = this.fb.nonNullable.group({
    summary: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    projectId: ['', [Validators.required]],
    type: ['', [Validators.required]],
    priority: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    assignee: ['', [Validators.required]],
    sprint: ['', [Validators.required]],
    status: ['', [Validators.required]],
    tags: [''],
    storyPoint: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
  });

  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      return;
    }
    this.issueService.getIssueById(id).subscribe((issue) => {
      this.issue.set(issue);
      this.userService.getUserById(issue.assignee).subscribe((u) => this.assigneeName.set(u.name));
    });

    const ownerId = this.auth.currentUser()?.userId;
    if (ownerId) {
      this.userService.getProjectsForUser(ownerId).subscribe((projects) => this.projects.set(projects));
    }
    this.userService.getAllUsers().subscribe((users) => this.users.set(users.filter((u) => u.role === 'ASSIGNEE')));
  }

  startEdit(): void {
    const issue = this.issue();
    if (!issue) {
      return;
    }
    this.form.reset({
      summary: issue.summary,
      projectId: String(issue.projectId),
      type: issue.type,
      priority: issue.priority,
      description: issue.description,
      assignee: String(issue.assignee),
      sprint: issue.sprint ?? '',
      status: issue.status,
      tags: issue.tags ?? '',
      storyPoint: issue.storyPoint ? String(issue.storyPoint) : '',
    });
    // Surface any pre-existing invalid fields (e.g. an issue created without a
    // description) immediately, instead of a silently-disabled Edit button.
    this.form.markAllAsTouched();
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  onSubmit(): void {
    const issue = this.issue();
    if (!issue || this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.serverError.set(null);
    const value = this.form.getRawValue();

    this.issueService
      .updateIssue(issue.id, {
        ...issue,
        summary: value.summary,
        projectId: Number(value.projectId),
        type: value.type as never,
        priority: value.priority as never,
        description: value.description,
        assignee: Number(value.assignee),
        sprint: value.sprint,
        status: value.status as never,
        tags: value.tags,
        storyPoint: Number(value.storyPoint),
        lastUpdated: new Date().toISOString().slice(0, 10),
      })
      .subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.issue.set(updated);
          this.userService.getUserById(updated.assignee).subscribe((u) => this.assigneeName.set(u.name));
          this.editing.set(false);
        },
        error: (err) => {
          this.submitting.set(false);
          this.serverError.set(extractErrorMessage(err, 'Unable to update issue. Please try again.'));
        },
      });
  }

  onReset(): void {
    this.startEdit();
  }
}
