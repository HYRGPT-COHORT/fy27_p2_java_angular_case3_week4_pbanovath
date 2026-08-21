import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectRequest, ProjectResponse } from '../models/project.model';
import { Issue } from '../models/issue.model';
import { API_BASE_URL } from './api-base-url.token';

/** Client for the /api/projects endpoints exposed by project-service. */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  createProject(request: ProjectRequest): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(`${this.baseUrl}/projects`, request);
  }

  updateProject(projectId: number, request: ProjectRequest): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(`${this.baseUrl}/projects/${projectId}`, request);
  }

  getAllProjects(): Observable<ProjectResponse[]> {
    return this.http.get<ProjectResponse[]>(`${this.baseUrl}/projects`);
  }

  getProjectById(projectId: number): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.baseUrl}/projects/${projectId}`);
  }

  getProjectsByOwner(ownerId: number): Observable<ProjectResponse[]> {
    return this.http.get<ProjectResponse[]>(`${this.baseUrl}/projects/owner/${ownerId}`);
  }

  getIssuesForProject(projectId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.baseUrl}/projects/${projectId}/issues`);
  }
}
