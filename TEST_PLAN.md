# Issue Tracking System — Final Test Plan & Execution Report

**Date:** 2026-08-19
**Scope:** Angular frontend (`angular125`) integrated with the live Spring Boot backend (service-registry, user-service, project-service, issue-service, api-gateway on port 8093).
**Method:** Automated unit tests (Vitest via `ng test`) + live, browser-driven functional testing against the running stack (no mocked backend) using Playwright tooling.

## 1. Environment

| Component | Port | Status during test run |
|---|---|---|
| service-registry (Eureka) | 8761 | Up |
| user-service | 8090 | Up |
| project-service | 8091 | Up |
| issue-service | 8092 | Up |
| api-gateway | 8093 | Up |
| Angular dev server | 4200 | Up |

## 2. Automated Test Suite

Command: `ng test --watch=false`
**Result: 45/45 tests passing across 9 spec files.**

| Spec file | Covers |
|---|---|
| `app.spec.ts` | Root component bootstraps |
| `shared/validators/prime-number.validator.spec.ts` | Prime story-point validator (primes, composites, 0/negative, non-integer, blank) |
| `shared/validators/date-range.validator.spec.ts` | End date not before start date, equal dates, missing values |
| `shared/utils/issue-search.util.spec.ts` | Search matches summary/description, case-insensitivity, invalid-regex fallback, no-match |
| `shared/utils/http-error.util.spec.ts` | Network failure (status 0) vs backend JSON message vs unknown error |
| `shared/components/issue-board/issue-board.spec.ts` | Assignee filter lists all assignees (regression test for a fixed defect) |
| `core/guards/auth.guard.spec.ts` | Logged-in allowed, logged-out redirected to `/login` |
| `core/guards/role.guard.spec.ts` | Correct-role allowed; wrong-role/no-user redirected appropriately |
| `core/services/auth.service.spec.ts` | Login/signup persist user + localStorage; failed login doesn't persist; logout clears state |

As part of this effort, `primeNumberValidator`, `dateRangeValidator`, and the summary/description regex-search logic were extracted out of their components into shared, exported, independently-testable modules under `shared/validators/` and `shared/utils/` (pure refactor, no behavior change) specifically so they could be unit tested.

## 3. Manual / Functional Test Matrix (executed live against the running stack)

Legend: ✅ Pass · 🛠️ Pass after fix (defect found and corrected during this session)

| ID | Area | Steps | Expected | Actual | Status |
|---|---|---|---|---|---|
| AUTH-01 | Invalid login | Submit login with correct email, wrong password | Error shown, no navigation, no session created | Backend returned `500` (not the documented `401`) with message "Invalid email or password"; frontend displayed it and did not log in | ✅ (backend status-code inconsistency noted, see §5) |
| AUTH-02 | Invalid login validation | Type malformed email, blur field | Inline "Enter a valid email address", submit disabled | Matched | ✅ |
| AUTH-03 | Valid login | Correct credentials + matching role | Redirect to `/owner/dashboard` | Matched | ✅ |
| SIGNUP-01 | Duplicate email signup | Sign up with an email that already exists | `409`-based error message shown, no navigation | Showed "User already exists with email: ..." correctly | ✅ |
| SIGNUP-02 | Invalid profile URL | Non-image-URL string in Profile field | Inline pattern error, submit disabled | Matched | ✅ |
| SIGNUP-03 | Valid signup (Assignee) | Fill all fields correctly, role = Assignee | Account created, redirect to `/assignee/dashboard` | Matched | ✅ |
| AUTHZ-01 | Owner → Assignee-only route | While logged in as Owner, navigate to `/assignee/dashboard` | Redirected back to `/owner/dashboard` | Matched | ✅ |
| AUTHZ-02 | Unauthenticated access | Logout, then navigate directly to `/owner/dashboard` | Redirected to `/login`; `localStorage` confirmed cleared | Matched | ✅ |
| AUTHZ-03 | Assignee → Owner-only route | While logged in as Assignee, navigate to `/owner/create-project` | Redirected back to `/assignee/dashboard` | Matched | ✅ |
| LOGOUT-01 | Logout | Click Logout | Session/localStorage cleared, redirected to `/login` | Matched | ✅ |
| NOPROJ-01 | No-projects state | Login as a brand-new Owner with 0 projects | "No projects Available!" message + "Create Project" link | Matched | ✅ |
| PROJ-01 | Create Project — name pattern | Enter special characters outside `{- / | .}` | Inline pattern error, submit disabled | Matched | ✅ |
| PROJ-02 | Create Project — date range | End date before start date | `dateRange` error, submit disabled | Matched | ✅ |
| PROJ-03 | Create Project — valid | Valid name + start/end dates | Project created, redirect to dashboard, new project selectable with its own distinct dates | Matched (verified across 2 different projects with different dates) | ✅ |
| ISSUE-01 | Story Point — non-prime | Enter `8` | "Story point must be a prime number", submit disabled | Matched | ✅ |
| ISSUE-02 | Sprint — zero/negative | Enter `0`, then `-1` | "Sprint must be a positive number", submit disabled | Matched | ✅ |
| ISSUE-03 | Create Issue — valid | Prime story point, positive sprint, all required fields | Issue created, redirected, appears on board in correct column | Matched | ✅ |
| FILTER-01 | Filter by assignee | Only one issue exists for a project (one assignee) | Dropdown should list **all** team members, not just those with existing issues | **Defect found:** dropdown only listed assignees who already had a card | 🛠️ Fixed — `IssueBoard.assigneeOptions` now lists every user with role `ASSIGNEE` |
| FILTER-02 | Filter by priority | Select `LOW` | Only LOW-priority issues remain visible per column | Matched | ✅ |
| SEARCH-01 | Search across projects | Select a project with 0 issues, search a term that matches an issue in a *different* owned project | Issue should still be found | **Defect found:** search was scoped only to the currently selected project's issues | 🛠️ Fixed — search now queries `getIssuesByOwner()` (all of the owner's issues) whenever a search term is present |
| SEARCH-02 | Invalid regex input | Type `[unterminated` in search | No crash; falls back to showing all issues | Matched, no exception thrown | ✅ |
| EDIT-01 | Owner edits an issue | Open an issue that was created with a blank (optional) description, click "Edit Issue" | Edit form should clearly indicate why Save is disabled, if it is | **Defect found:** "Edit" button was silently disabled with no visible error, because Edit Issue requires a description (min 10 chars) while Create Issue allows it to be blank | 🛠️ Fixed — `startEdit()` now calls `markAllAsTouched()` so pre-existing invalid fields show their error immediately |
| EDIT-02 | Owner edits an issue (after fix) | Fill description, change priority/status, save | Changes persisted via `PUT /api/issues/{id}`, detail view reflects new values | Matched | ✅ |
| ASSIGNEE-01 | Assignee dashboard | Login as the assignee of the edited issue | Issue count and card shown correctly with updated priority | Matched | ✅ |
| ASSIGNEE-02 | Status update | Open issue, change status dropdown | "Save Updates" enables only after a change, persists via API, shows success message, then disables again | Matched | ✅ |
| ERR-01 | Duplicate submit | Click "Create" once, confirm only one request fires and button disables/relabels immediately | Only one `POST` sent | Matched (confirmed via request-count instrumentation) | ✅ |
| ERR-02 | Backend/network failure | Force the create-project `POST` to fail at the network level | User-friendly error, form data retained, button re-enabled for retry | **Defect found:** raw browser text `"Failed to fetch"` was shown verbatim to the user | 🛠️ Fixed — new `extractErrorMessage()` util distinguishes network failures (`status === 0`) from real backend JSON error bodies, shown across all 6 forms |
| RESP-01 | Responsive layout (375px viewport) | Resize to a mobile width and inspect the dashboard | No horizontal overflow; sidebar and board adapt | **Defect found:** fixed 4-column board grid + fixed-width sidebar caused ~680px content in a 375px viewport | 🛠️ Fixed — added breakpoints (board collapses to 2 then 1 column; sidebar stacks above content; header search box wraps) |
| A11Y-01 | Keyboard-only login | Tab through Email → Password → Role → Login, then Enter | All fields reachable via Tab; Enter submits the form | Matched once the role change settled; see note in §5 about a rapid-keystroke timing edge case | ✅ (with a Low-priority note) |
| A11Y-02 | Focus visibility | Inspect computed outline style on a focused input | Native focus ring must not be silently removed without replacement | Default browser focus outline preserved (`outline-style: auto`) — not suppressed anywhere in custom CSS | ✅ |

## 4. Defects Found and Fixed This Session

1. **Assignee filter incomplete** — `shared/components/issue-board/issue-board.ts`: `assigneeOptions` was derived from issues already on the board instead of all team members.
2. **Search scoped to one project** — `features/owner/dashboard/owner-dashboard.ts`: search now falls back to `getIssuesByOwner()` across all projects when a term is present.
3. **Silent invalid Edit form** — `features/owner/issue-detail/owner-issue-detail.ts`: `startEdit()` now marks the form touched so pre-existing invalid fields (e.g. blank description) show their message immediately instead of just disabling Save with no explanation.
4. **Raw network error leaked to users** — new `shared/utils/http-error.util.ts` (`extractErrorMessage`) applied to all 6 places a `serverError` was set from an HTTP error (login, signup, create-project, create-issue, owner issue edit, assignee status update). Network failures (`status === 0`) now show a friendly message instead of the browser's raw `"Failed to fetch"`.
5. **Responsive overflow on narrow viewports** — CSS-only breakpoints added to `issue-board.css`, `header.css`, `owner-layout.css`, and `assignee-layout.css`.
6. *(Earlier this session, already fixed before this test pass)* API Gateway CORS misconfiguration, dashboard default-project confusion investigation, and the assignee/search issues above.

No other defects required an application-behavior change; all other tested scenarios matched expected behavior on the first pass.

## 5. Notes, Backend Inconsistencies, and Non-Blocking Observations

- **Login failure returns HTTP 500, not 401.** The documented backend contract has an `InvalidCredentialsException` → 401 mapping, but the running `user-service` returned a 500 for a bad password during testing. The frontend still handles this gracefully (shows the backend's message, does not log the user in), but the backend team should confirm/fix the exception mapping so monitoring/alerting doesn't mistake bad-credential attempts for server errors.
- **Keyboard timing edge case (Low priority):** If a user changes the Role `<select>` via ArrowDown and immediately presses Tab in the same instant (faster than Angular's change detection settles), the browser may momentarily still see the submit button as `disabled` and skip it in tab order once. This self-resolves — the very next Tab reaches the button normally — and is a general reactive-UI timing characteristic rather than a structural accessibility violation. No code change made for this; flagged for awareness only.
- **`https://example.com/photo.png` test fixture image** used during signup tests is blocked by the browser's ORB policy in the test environment (`net::ERR_BLOCKED_BY_ORB`) — this is a test-data artifact (the placeholder domain doesn't serve an image), not an application defect. Profile images render correctly for real image URLs (verified with `pngmart.com` URLs earlier in this project).

## 6. Out of Scope / Recommended Follow-Up

- No end-to-end (Playwright/Cypress) test project exists yet; this session's functional coverage was executed manually via live browser driving rather than checked-in E2E specs. Recommend adding a `e2e/` Playwright project for regression coverage of the flows in §3.
- Full WCAG-level accessibility audit (ARIA roles/labels on custom controls, color contrast) was not performed — only keyboard reachability and focus-visibility were spot-checked.
- Backend input validation gaps noted in earlier architecture review (issue-service has no `@Valid` bean validation) remain unchanged; frontend validation compensates for the primary user flows but a malformed direct API call could still reach the database with invalid data.

## 7. Follow-Up Session — Additional Checklist (2026-08-19)

Re-verified the core authz/error-handling checklist and added coverage for items not yet explicitly tested.

| ID | Scenario | Result |
|---|---|---|
| Owner → Assignee-only routes blocked | Re-confirmed | ✅ Pass |
| Assignee → Owner-only routes blocked | Re-confirmed | ✅ Pass |
| Unauthenticated → redirected to Login | Re-confirmed | ✅ Pass |
| Logout prevents access to protected pages | Re-confirmed (localStorage cleared, guard redirects) | ✅ Pass |
| **Browser back button after logout** | Logged in as Owner, navigated to an issue detail page (building history), logged out, then pressed Back twice | ✅ Pass — both attempts to return to `/owner/issue/8` and `/owner/dashboard` via history were re-guarded by the Angular Router and redirected straight back to `/login`; no protected content ever rendered. SPA routing re-runs `canActivate` on every popstate, so there's no bfcache exposure risk here. |
| Invalid login shows a clear error | Re-confirmed | ✅ Pass |
| **Backend completely unavailable** | Aborted all `**/api/**` requests (`ERR_CONNECTION_REFUSED`) and attempted login | ✅ Pass — friendly "Network error: unable to reach the server..." shown, no crash, retryable |
| **Backend unavailable while already logged in (dashboard load)** | Reloaded `/owner/dashboard` with all API calls aborted | 🛠️ **Defect found and fixed:** the dashboard silently rendered "No projects Available!" — indistinguishable from a user who genuinely has zero projects. Added a `loadError` signal to `OwnerDashboard` and `AssigneeDashboard`; a failed initial fetch now shows a dedicated red "Network error..." banner instead of the empty-state message. Also added `error` callbacks to the sidebar stat fetches in both layouts so a backend hiccup no longer spams the console with unhandled `HttpErrorResponse` errors. |
| **API validation errors displayed properly** | Sent a raw invalid `POST /api/projects` directly to the gateway to inspect the real error shape | ⚠️ Backend note: the response was Spring Boot's **raw default error body** (`{timestamp, status, error, trace, path}`) containing the **entire stack trace as text**, not the clean `{errors: {field: message}}` shape assumed earlier — `project-service` has no `@ControllerAdvice`/`GlobalExceptionHandler` mapping `MethodArgumentNotValidException` to a safe response. Confirmed the frontend does **not** leak this: `extractErrorMessage()` only trusts a structured `message` string field, so it safely falls back to "Unable to create project. Please try again." with no stack trace shown to the user. No frontend change needed, but flagged for the backend team since users currently can't see *which* field failed server-side (client-side validation covers the practical cases). |
| Repeated clicks don't create duplicates | Re-confirmed via request-count instrumentation (1 `POST` fired) | ✅ Pass |
| Invalid regex search doesn't crash | Re-confirmed | ✅ Pass |
| **Refreshing a protected page** | Full page reload (`F5`) on `/owner/dashboard` and on `/owner/issue/8` | ✅ Pass — session persists via `localStorage`, correct data reloads in both cases |

### New defect fixed this pass
- **Misleading empty state on backend outage** (`owner-dashboard.ts`/`.html`/`.css`, `assignee-dashboard.ts`/`.html`/`.css`, `owner-layout.ts`, `assignee-layout.ts`): dashboards now distinguish "zero data" from "failed to load data" and sidebar stat fetches fail silently instead of throwing unhandled observable errors.

All 45 automated unit tests and the production build (`ng build`) remain green after these changes.

