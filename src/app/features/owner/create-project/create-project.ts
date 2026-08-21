import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ProjectService } from '../../../core/services/project.service';
import { dateRangeValidator } from '../../../shared/validators/date-range.validator';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Create Project form for Project Owners, built with Reactive Forms. */
@Component({
  selector: 'app-create-project',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-project.html',
  styleUrl: './create-project.css',
})
export class CreateProject {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly serverError = signal<string | null>(null);

  // Project name: letters/numbers/spaces plus - / | . only.
  private readonly projectNamePattern = /^[a-zA-Z0-9\s\-/|.]+$/;

  readonly form = this.fb.nonNullable.group(
    {
      projectName: ['', [Validators.required, Validators.maxLength(150), Validators.pattern(this.projectNamePattern)]],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
    },
    { validators: [dateRangeValidator] }
  );

  get f() {
    return this.form.controls;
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

    this.projectService
      .createProject({
        projectName: value.projectName,
        projectOwner: ownerId,
        startDate: value.startDate,
        endDate: value.endDate,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.router.navigate(['/owner/dashboard']);
        },
        error: (err) => {
          this.submitting.set(false);
          this.serverError.set(extractErrorMessage(err, 'Unable to create project. Please try again.'));
        },
      });
  }

  onReset(): void {
    this.form.reset({ projectName: '', startDate: '', endDate: '' });
  }
}
