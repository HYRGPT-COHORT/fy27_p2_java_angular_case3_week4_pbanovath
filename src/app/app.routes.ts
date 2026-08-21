import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/auth/signup/signup').then((m) => m.Signup),
  },
  {
    path: 'owner',
    canActivate: [authGuard, roleGuard('PROJECT_OWNER')],
    loadComponent: () => import('./features/owner/owner-layout/owner-layout').then((m) => m.OwnerLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/owner/dashboard/owner-dashboard').then((m) => m.OwnerDashboard),
      },
      {
        path: 'create-project',
        loadComponent: () =>
          import('./features/owner/create-project/create-project').then((m) => m.CreateProject),
      },
      {
        path: 'create-issue',
        loadComponent: () => import('./features/owner/create-issue/create-issue').then((m) => m.CreateIssue),
      },
      {
        path: 'issue/:id',
        loadComponent: () =>
          import('./features/owner/issue-detail/owner-issue-detail').then((m) => m.OwnerIssueDetail),
      },
    ],
  },
  {
    path: 'assignee',
    canActivate: [authGuard, roleGuard('ASSIGNEE')],
    loadComponent: () =>
      import('./features/assignee/assignee-layout/assignee-layout').then((m) => m.AssigneeLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/assignee/dashboard/assignee-dashboard').then((m) => m.AssigneeDashboard),
      },
      {
        path: 'issue/:id',
        loadComponent: () =>
          import('./features/assignee/issue-detail/assignee-issue-detail').then((m) => m.AssigneeIssueDetail),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
