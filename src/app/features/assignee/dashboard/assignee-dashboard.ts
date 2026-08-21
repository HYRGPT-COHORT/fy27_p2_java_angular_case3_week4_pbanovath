import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { IssueService } from '../../../core/services/issue.service';
import { UserService } from '../../../core/services/user.service';
import { Issue } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';
import { IssueBoard } from '../../../shared/components/issue-board/issue-board';
import { SearchStateService } from '../../../shared/services/search-state.service';
import { filterIssuesBySearchTerm } from '../../../shared/utils/issue-search.util';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Assignee dashboard: shows issues assigned to the logged-in user, grouped by status. */
@Component({
  selector: 'app-assignee-dashboard',
  standalone: true,
  imports: [CommonModule, IssueBoard],
  templateUrl: './assignee-dashboard.html',
  styleUrl: './assignee-dashboard.css',
})
export class AssigneeDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly issueService = inject(IssueService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly searchState = inject(SearchStateService);

  readonly issues = signal<Issue[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly loadError = signal<string | null>(null);
  // Purely presentational: drives a loading indicator instead of a blank screen while fetching.
  readonly loading = signal(true);
  readonly searchTerm = this.searchState.searchTerm;

  readonly visibleIssues = computed(() => filterIssuesBySearchTerm(this.issues(), this.searchTerm()));

  ngOnInit(): void {
    const userId = this.auth.currentUser()?.userId;
    if (!userId) {
      return;
    }
    this.issueService.getIssuesByAssignee(userId).subscribe({
      next: (issues) => {
        this.issues.set(issues);
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(extractErrorMessage(err, 'Unable to load your issues. Please try again.'));
        this.loading.set(false);
      },
    });
    this.userService.getAllUsers().subscribe((users) => this.users.set(users));
  }

  goToIssue(issue: Issue): void {
    this.router.navigate(['/assignee/issue', issue.id]);
  }
}
