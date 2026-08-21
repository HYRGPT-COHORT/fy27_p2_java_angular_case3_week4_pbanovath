/** Roles supported by the Issue Tracking System, matching backend `Role` enum. */
export type Role = 'PROJECT_OWNER' | 'ASSIGNEE';

/** Payload sent to POST /api/users/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Payload sent to POST /api/users (signup) */
export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  profile?: string;
  role: Role;
}

/** Shape returned by user-service for both login and signup, and all user lookups. */
export interface UserResponse {
  userId: number;
  name: string;
  email: string;
  profile: string;
  role: Role;
}
