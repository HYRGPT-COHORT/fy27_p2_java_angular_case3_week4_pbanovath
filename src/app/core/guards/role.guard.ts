import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/user.model';

/** Restricts a route to a specific role, redirecting to the correct dashboard otherwise. */
export const roleGuard = (allowedRole: Role): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.currentUser();

    if (!user) {
      return router.parseUrl('/login');
    }
    if (user.role !== allowedRole) {
      return router.parseUrl(user.role === 'PROJECT_OWNER' ? '/owner/dashboard' : '/assignee/dashboard');
    }
    return true;
  };
};
