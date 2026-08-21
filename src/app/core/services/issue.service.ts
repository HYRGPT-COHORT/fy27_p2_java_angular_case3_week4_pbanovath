import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue } from '../models/issue.model';
import { API_BASE_URL } from './api-base-url.token';

/** Client for the /api/issues endpoints exposed by issue-service. */
@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  createIssue(issue: Partial<Issue>): Observable<Issue> {
    return this.http.post<Issue>(`${this.baseUrl}/issues`, issue);
  }

  updateIssue(id: number, issue: Partial<Issue>): Observable<Issue> {
    return this.http.put<Issue>(`${this.baseUrl}/issues/${id}`, issue);
  }

  getAllIssues(): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.baseUrl}/issues`);
  }

  getIssueById(id: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.baseUrl}/issues/${id}`);
  }

  getIssuesByProject(projectId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.baseUrl}/issues/project/${projectId}`);
  }

  getIssuesByOwner(ownerId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.baseUrl}/issues/owner/${ownerId}`);
  }

  getIssuesByAssignee(assigneeId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.baseUrl}/issues/assignee/${assigneeId}`);
  }
}
