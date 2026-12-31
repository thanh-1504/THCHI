import {
  type AuthSession,
  authSessionSchema,
  type RegisterInput,
  type Registration,
  registrationSchema,
  type ResendOtpInput,
  type VerifyOtpInput,
} from '@thchi/shared';
import { toApiError } from '../../../lib/apiError';
import { http } from '../../../lib/http';

export async function register(input: RegisterInput): Promise<Registration> {
  return registrationSchema.parse((await http.post('/auth/register', input)).data);
}

export async function verifyOtp(input: VerifyOtpInput): Promise<AuthSession> {
  return authSessionSchema.parse((await http.post('/auth/verify-otp', input)).data);
}

export async function resendOtp(input: ResendOtpInput): Promise<Registration> {
  return registrationSchema.parse((await http.post('/auth/resend-otp', input)).data);
}

// Trả null khi chưa đăng nhập hoặc phiên đã hết hạn.
export async function refreshSession(signal?: AbortSignal): Promise<AuthSession | null> {
  try {
    return authSessionSchema.parse((await http.post('/auth/refresh', undefined, { signal })).data);
  } catch (error) {
    if (toApiError(error).code === 'UNAUTHENTICATED') return null;
    throw error;
  }
}
