import { InjectionToken } from '@angular/core';

/** Base URL for all API calls, routed through the API Gateway (port 8093). */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:8093/api',
});
