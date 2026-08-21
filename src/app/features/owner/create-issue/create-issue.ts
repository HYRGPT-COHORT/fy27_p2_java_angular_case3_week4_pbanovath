import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { IssueService } from '../../../core/services/issue.service';
import { ProjectResponse } from '../../../core/models/project.model';
import { UserResponse } from '../../../core/models/user.model';
import { PRIORITY_OPTIONS, STATUS_LABELS, STATUS_OPTIONS, TYPE_OPTIONS } from '../../../core/models/issue.model';
import { primeNumberValidator } from '../../../shared/validators/prime-number.validator';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Create Issue form for Project Owners, built with Reactive Forms. */
@Component({
  selector: 'app-create-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-issue.html',
  styleUrl: './create-issue.css',
})
export class CreateIssue implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly issueService = inject(IssueService);
  private readonly router = inject(Router);

  readonly priorities = PRIORITY_OPTIONS;
  readonly types = TYPE_OPTIONS;
  readonly statuses = STATUS_OPTIONS;
  readonly statusLabels = STATUS_LABELS;
  readonly projects = signal<ProjectResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly submitting = signal(false);
  readonly serverError = signal<string | null>(null);

  private readonly summaryPattern = /^[a-zA-Z0-9\s\-/|.]+$/;

  readonly form = this.fb.nonNullable.group({
    summary: ['', [Validators.required, Validators.maxLength(150), Validators.pattern(this.summaryPattern)]],
    type: ['', [Validators.required]],
    projectId: ['', [Validators.required]],
    description: ['', [Validators.maxLength(500)]],
    priority: ['', [Validators.required]],
    assignee: ['', [Validators.required]],
    tags: ['', [Validators.maxLength(100)]],
    storyPoint: ['', [Validators.required, primeNumberValidator]],
    sprint: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
    status: ['', [Validators.required]],
  });

  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {
    const ownerId = this.auth.currentUser()?.userId;
    if (!ownerId) {
      return;
    }
    this.userService.getProjectsForUser(ownerId).subscribe((projects) => this.projects.set(projects));
    this.userService.getAllUsers().subscribe((users) => this.users.set(users.filter((u) => u.role === 'ASSIGNEE')));
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    const ownerId = this.auth.currentUser()?.userId;
    if (!ownerId) {
      return;
    }

    this.submitting.set(true);
    this.serverError.set(null);
    const value = this.form.getRawValue();
    const today = new Date().toISOString().slice(0, 10);

    this.issueService
      .createIssue({
        summary: value.summary,
        type: value.type as never,
        projectId: Number(value.projectId),
        description: value.description,
        priority: value.priority as never,
        assignee: Number(value.assignee),
        tags: value.tags,
        storyPoint: Number(value.storyPoint),
        sprint: value.sprint,
        createdBy: ownerId,
        status: value.status as never,
        createdOn: today,
        lastUpdated: today,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.router.navigate(['/owner/dashboard']);
        },
        error: (err) => {
          this.submitting.set(false);
          this.serverError.set(extractErrorMessage(err, 'Unable to create issue. Please try again.'));
        },
      });
  }

  onReset(): void {
    this.form.reset({
      summary: '',
      type: '',
      projectId: '',
      description: '',
      priority: '',
      assignee: '',
      tags: '',
      storyPoint: '',
      sprint: '',
      status: '',
    });
  }
}
