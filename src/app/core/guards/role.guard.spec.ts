import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { roleGuard } from './role.guard';
import { AuthService } from '../services/auth.service';
import { UserResponse } from '../models/user.model';
import { installLocalStorageStub } from '../testing/local-storage-stub';

function user(overrides: Partial<UserResponse>): UserResponse {
  return { userId: 1, name: 'Test User', email: 't@example.com', profile: '', role: 'ASSIGNEE', ...overrides };
}

describe('roleGuard', () => {
  beforeEach(() => installLocalStorageStub());

  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    return { auth, router };
  }

  it('allows activation when the current user matches the required role', () => {
    const { auth } = setup();
    vi.spyOn(auth, 'currentUser').mockReturnValue(user({ role: 'PROJECT_OWNER' }));

    const result = TestBed.runInInjectionContext(() => roleGuard('PROJECT_OWNER')({} as never, {} as never));

    expect(result).toBe(true);
  });

  it('redirects to /login when no user is logged in', () => {
    const { auth, router } = setup();
    vi.spyOn(auth, 'currentUser').mockReturnValue(null);
    const parseUrlSpy = vi.spyOn(router, 'parseUrl');

    TestBed.runInInjectionContext(() => roleGuard('PROJECT_OWNER')({} as never, {} as never));

    expect(parseUrlSpy).toHaveBeenCalledWith('/login');
  });

  it('redirects an Assignee away from an Owner-only route to the assignee dashboard', () => {
    const { auth, router } = setup();
    vi.spyOn(auth, 'currentUser').mockReturnValue(user({ role: 'ASSIGNEE' }));
    const parseUrlSpy = vi.spyOn(router, 'parseUrl');

    TestBed.runInInjectionContext(() => roleGuard('PROJECT_OWNER')({} as never, {} as never));

    expect(parseUrlSpy).toHaveBeenCalledWith('/assignee/dashboard');
  });

  it('redirects a Project Owner away from an Assignee-only route to the owner dashboard', () => {
    const { auth, router } = setup();
    vi.spyOn(auth, 'currentUser').mockReturnValue(user({ role: 'PROJECT_OWNER' }));
    const parseUrlSpy = vi.spyOn(router, 'parseUrl');

    TestBed.runInInjectionContext(() => roleGuard('ASSIGNEE')({} as never, {} as never));

    expect(parseUrlSpy).toHaveBeenCalledWith('/owner/dashboard');
  });
});
