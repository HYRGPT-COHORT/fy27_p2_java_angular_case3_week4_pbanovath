import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { UserResponse } from '../models/user.model';
import { installLocalStorageStub } from '../testing/local-storage-stub';

const STORAGE_KEY = 'its_current_user';

const mockUser: UserResponse = {
  userId: 6,
  name: 'Priyanka Test',
  email: 'priyanka.owner@example.com',
  profile: 'https://example.com/p.png',
  role: 'PROJECT_OWNER',
};

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    installLocalStorageStub();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('starts logged out when localStorage is empty', () => {
    expect(service.isLoggedIn()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });

  it('sets currentUser and persists to localStorage on successful login', () => {
    service.login({ email: mockUser.email, password: 'Passw0rd!' }).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/users/login'));
    req.flush(mockUser);

    expect(service.currentUser()).toEqual(mockUser);
    expect(service.isLoggedIn()).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(mockUser);
  });

  it('sets currentUser and persists to localStorage on successful signup', () => {
    service.signup({ name: mockUser.name, email: mockUser.email, password: 'Passw0rd!', role: 'PROJECT_OWNER' }).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/users'));
    req.flush(mockUser);

    expect(service.currentUser()).toEqual(mockUser);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(mockUser);
  });

  it('does not set currentUser when login fails', () => {
    service.login({ email: mockUser.email, password: 'wrong' }).subscribe({ error: () => undefined });

    const req = httpMock.expectOne((r) => r.url.endsWith('/users/login'));
    req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('clears currentUser and localStorage on logout', () => {
    service.login({ email: mockUser.email, password: 'Passw0rd!' }).subscribe();
    httpMock.expectOne((r) => r.url.endsWith('/users/login')).flush(mockUser);
    expect(service.isLoggedIn()).toBe(true);

    service.logout();

    expect(service.isLoggedIn()).toBe(false);
    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
