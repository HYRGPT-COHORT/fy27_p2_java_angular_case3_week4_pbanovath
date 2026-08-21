import { HttpErrorResponse } from '@angular/common/http';

/**
 * Extracts a user-safe error message from a failed HTTP request.
 *
 * A genuine network failure (offline, CORS block, DNS failure, aborted request) surfaces as
 * `status === 0` with the browser/runtime's own raw error (e.g. "Failed to fetch") in `error`,
 * which must NOT be shown as if it were a server message. Only a structured JSON error body
 * from the backend (an object with a string `message` field) is treated as safe to display.
 */
export function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Network error: unable to reach the server. Please check your connection and try again.';
    }
    const body = err.error;
    if (body && typeof body === 'object' && typeof (body as { message?: unknown }).message === 'string') {
      return (body as { message: string }).message;
    }
  }
  return fallback;
}
