import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { installLocalStorageStub } from '../testing/local-storage-stub';

describe('authGuard', () => {
  beforeEach(() => installLocalStorageStub());

  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    return { auth, router };
  }

  it('allows activation when a user is logged in', () => {
    const { auth } = setup();
    vi.spyOn(auth, 'isLoggedIn').mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));

    expect(result).toBe(true);
  });

  it('redirects to /login when no user is logged in', () => {
    const { auth, router } = setup();
    vi.spyOn(auth, 'isLoggedIn').mockReturnValue(false);
    const parseUrlSpy = vi.spyOn(router, 'parseUrl');

    TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));

    expect(parseUrlSpy).toHaveBeenCalledWith('/login');
  });
});
