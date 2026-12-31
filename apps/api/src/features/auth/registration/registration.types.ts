import type { AuthSession } from '@thchi/shared';
import type { RefreshToken } from '../session/session.types.js';

export interface VerifiedRegistration {
  session: AuthSession;
  refreshToken: RefreshToken;
}
