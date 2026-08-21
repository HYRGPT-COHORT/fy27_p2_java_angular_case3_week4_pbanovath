import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../core/models/user.model';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Login screen built with Template Driven Forms, as required by the spec. */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  role: Role | '' = '';

  readonly submitting = signal(false);
  readonly serverError = signal<string | null>(null);
  // Purely presentational: toggles the password field's input type.
  readonly showPassword = signal(false);

  readonly roles: Role[] = ['PROJECT_OWNER', 'ASSIGNEE'];

  togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.serverError.set(null);

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (user) => {
        this.submitting.set(false);
        if (user.role !== this.role) {
          this.serverError.set('Selected role does not match this account. Please pick the correct role.');
          this.auth.logout();
          return;
        }
        this.router.navigate([user.role === 'PROJECT_OWNER' ? '/owner/dashboard' : '/assignee/dashboard']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.serverError.set(extractErrorMessage(err, 'Invalid email or password.'));
      },
    });
  }
}
