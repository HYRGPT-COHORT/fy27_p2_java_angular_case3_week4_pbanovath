import { RenderMode, ServerRoute } from '@angular/ssr';

// All routes are rendered client-side: the app is a login-gated dashboard driven by
// user-specific data from the backend, so server prerendering/SSR provides no benefit here.
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
