import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { ProjectService } from '../../../core/services/project.service';
import { IssueService } from '../../../core/services/issue.service';
import { ProjectResponse } from '../../../core/models/project.model';
import { Issue } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';
import { IssueBoard } from '../../../shared/components/issue-board/issue-board';
import { SearchStateService } from '../../../shared/services/search-state.service';
import { filterIssuesBySearchTerm } from '../../../shared/utils/issue-search.util';
import { extractErrorMessage } from '../../../shared/utils/http-error.util';

/** Project Owner main dashboard: project selector, issue board and search/filtering. */
@Component({
  selector: 'app-owner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IssueBoard],
  templateUrl: './owner-dashboard.html',
  styleUrl: './owner-dashboard.css',
})
export class OwnerDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);
  private readonly issueService = inject(IssueService);
  private readonly router = inject(Router);
  private readonly searchState = inject(SearchStateService);

  readonly user = this.auth.currentUser;
  readonly loading = signal(true);
  // Distinguishes "the backend really returned zero projects" from "the request failed",
  // so a network/backend outage isn't shown to the user as a false "no projects" state.
  readonly loadError = signal<string | null>(null);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly selectedProjectId = signal<number | null>(null);
  readonly issues = signal<Issue[]>([]);
  // All issues owned by the logged-in Project Owner, across every project, used for search
  // so results aren't limited to whichever project happens to be selected in the dropdown.
  readonly allIssues = signal<Issue[]>([]);
  readonly users = signal<UserResponse[]>([]);

  readonly selectedProject = computed(
    () => this.projects().find((p) => p.id === this.selectedProjectId()) ?? null
  );

  readonly searchTerm = this.searchState.searchTerm;

  readonly visibleIssues = computed(() => {
    const term = this.searchTerm().trim();
    if (!term) {
      return this.issues();
    }
    return filterIssuesBySearchTerm(this.allIssues(), term);
  });

  ngOnInit(): void {
    const userId = this.auth.currentUser()?.userId;
    if (!userId) {
      return;
    }
    this.userService.getAllUsers().subscribe((users) => this.users.set(users));
    this.issueService.getIssuesByOwner(userId).subscribe((issues) => this.allIssues.set(issues));
    this.userService.getProjectsForUser(userId).subscribe({
      next: (projects) => {
        this.projects.set(projects);
        if (projects.length > 0) {
          this.selectProject(projects[0].id);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(extractErrorMessage(err, 'Unable to load your projects. Please try again.'));
      },
    });
  }

  selectProject(projectId: number): void {
    this.selectedProjectId.set(projectId);
    this.projectService.getIssuesForProject(projectId).subscribe((issues) => this.issues.set(issues));
  }

  onProjectChange(projectId: string): void {
    if (!projectId) {
      this.selectedProjectId.set(null);
      this.issues.set([]);
      return;
    }
    this.selectProject(Number(projectId));
  }

  goToIssue(issue: Issue): void {
    this.router.navigate(['/owner/issue', issue.id]);
  }

  formatDate(date: string | undefined): string {
    if (!date) {
      return '';
    }
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }
}
