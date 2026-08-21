import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest, SignupRequest, UserResponse } from '../models/user.model';
import { API_BASE_URL } from './api-base-url.token';

const STORAGE_KEY = 'its_current_user';

/** Handles login/signup calls and persists the logged-in user client-side (no JWT is issued by the backend). */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  /** Reactive signal holding the currently logged-in user, or null when logged out. */
  readonly currentUser = signal<UserResponse | null>(this.readStoredUser());

  login(request: LoginRequest): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${this.baseUrl}/users/login`, request)
      .pipe(tap((user) => this.setCurrentUser(user)));
  }

  signup(request: SignupRequest): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${this.baseUrl}/users`, request)
      .pipe(tap((user) => this.setCurrentUser(user)));
  }

  logout(): void {
    this.currentUser.set(null);
    if (this.isBrowser) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  private setCurrentUser(user: UserResponse): void {
    this.currentUser.set(user);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
  }

  private readStoredUser(): UserResponse | null {
    if (!this.isBrowser) {
      return null;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserResponse) : null;
  }
}
