import type { AuthUser } from '@thchi/shared';

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: AuthUser['role'];
}

export interface NewUser {
  email: string;
  passwordHash: string;
  displayName: string;
}
