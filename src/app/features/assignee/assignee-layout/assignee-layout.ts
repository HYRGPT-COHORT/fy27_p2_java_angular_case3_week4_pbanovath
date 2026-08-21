import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { IssueService } from '../../../core/services/issue.service';
import { Header } from '../../../shared/components/header/header';
import { SearchStateService } from '../../../shared/services/search-state.service';

/** Layout shell for Assignee routes: sidebar with profile info + header + routed content. */
@Component({
  selector: 'app-assignee-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Header],
  providers: [SearchStateService],
  templateUrl: './assignee-layout.html',
  styleUrl: './assignee-layout.css',
})
export class AssigneeLayout implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly issueService = inject(IssueService);
  private readonly router = inject(Router);
  readonly searchState = inject(SearchStateService);

  readonly user = this.auth.currentUser;
  readonly issueCount = signal(0);
  // Purely presentational: lets desktop/tablet users reclaim horizontal space.
  readonly collapsed = signal(false);

  toggleSidebar(): void {
    this.collapsed.update((value) => !value);
  }

  ngOnInit(): void {
    this.refreshStats();
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => this.refreshStats());
  }

  private refreshStats(): void {
    const userId = this.user()?.userId;
    if (!userId) {
      return;
    }
    this.issueService.getIssuesByAssignee(userId).subscribe({
      next: (issues) => this.issueCount.set(issues.length),
      error: () => undefined,
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
