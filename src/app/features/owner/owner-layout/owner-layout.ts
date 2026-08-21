import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { IssueService } from '../../../core/services/issue.service';
import { Header } from '../../../shared/components/header/header';
import { SearchStateService } from '../../../shared/services/search-state.service';

/** Layout shell for Project Owner routes: sidebar navigation + header + routed content. */
@Component({
  selector: 'app-owner-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, Header],
  providers: [SearchStateService],
  templateUrl: './owner-layout.html',
  styleUrl: './owner-layout.css',
})
export class OwnerLayout implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly issueService = inject(IssueService);
  private readonly router = inject(Router);
  readonly searchState = inject(SearchStateService);

  readonly user = this.auth.currentUser;
  readonly projectCount = signal(0);
  readonly issueCount = signal(0);
  // Purely presentational: lets desktop/tablet users reclaim horizontal space.
  readonly collapsed = signal(false);

  toggleSidebar(): void {
    this.collapsed.update((value) => !value);
  }

  ngOnInit(): void {
    this.refreshStats();
    // Child routes (dashboard/create-project/create-issue) share this layout instance,
    // so re-fetch sidebar stats whenever navigation completes within /owner.
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => this.refreshStats());
  }

  private refreshStats(): void {
    const userId = this.user()?.userId;
    if (!userId) {
      return;
    }
    // Sidebar counters are non-critical; swallow errors so a backend hiccup doesn't
    // spam the console with unhandled observable errors (they just stay at their last value).
    this.userService.getProjectsForUser(userId).subscribe({
      next: (projects) => this.projectCount.set(projects.length),
      error: () => undefined,
    });
    this.issueService.getIssuesByOwner(userId).subscribe({
      next: (issues) => this.issueCount.set(issues.length),
      error: () => undefined,
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
