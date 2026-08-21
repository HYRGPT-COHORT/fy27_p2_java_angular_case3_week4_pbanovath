import { describe, expect, it } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { extractErrorMessage } from './http-error.util';

describe('extractErrorMessage', () => {
  it('returns a friendly network-error message when status is 0 (offline/CORS/aborted)', () => {
    const err = new HttpErrorResponse({ status: 0, error: new TypeError('Failed to fetch') });

    expect(extractErrorMessage(err, 'fallback')).toMatch(/network error/i);
  });

  it('returns the backend message when the error body is a structured JSON object', () => {
    const err = new HttpErrorResponse({ status: 409, error: { message: 'User already exists with email: a@b.com' } });

    expect(extractErrorMessage(err, 'fallback')).toBe('User already exists with email: a@b.com');
  });

  it('falls back to the provided default when the error body has no message field', () => {
    const err = new HttpErrorResponse({ status: 500, error: 'Internal Server Error' });

    expect(extractErrorMessage(err, 'fallback')).toBe('fallback');
  });

  it('falls back to the provided default for a non-HttpErrorResponse value', () => {
    expect(extractErrorMessage(new Error('boom'), 'fallback')).toBe('fallback');
    expect(extractErrorMessage(undefined, 'fallback')).toBe('fallback');
  });
});
