import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../core/models/user.model';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Signup screen built with Reactive Forms, as required by the spec. */
@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly roles: Role[] = ['PROJECT_OWNER', 'ASSIGNEE'];
  readonly submitting = signal(false);
  readonly serverError = signal<string | null>(null);
  // Purely presentational: toggles the password field's input type.
  readonly showPassword = signal(false);

  togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  // Basic http(s) image URL validation.
  private readonly imageUrlPattern = /^(https?:\/\/).+\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    profile: ['', [Validators.required, Validators.pattern(this.imageUrlPattern)]],
    role: ['' as Role | '', [Validators.required]],
  });

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.serverError.set(null);

    const value = this.form.getRawValue();
    this.auth
      .signup({
        name: value.name,
        email: value.email,
        password: value.password,
        profile: value.profile,
        role: value.role as Role,
      })
      .subscribe({
        next: (user) => {
          this.submitting.set(false);
          this.router.navigate([user.role === 'PROJECT_OWNER' ? '/owner/dashboard' : '/assignee/dashboard']);
        },
        error: (err) => {
          this.submitting.set(false);
          this.serverError.set(extractErrorMessage(err, 'Unable to create account. Please try again.'));
        },
      });
  }

  onReset(): void {
    this.form.reset({ name: '', email: '', password: '', profile: '', role: '' });
  }
}
