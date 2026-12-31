import { ApiException } from '../../../common/api.exception.js';
import { OTP_MAX_ATTEMPTS } from '../auth.constants.js';

export function emailInUse(): ApiException {
  return new ApiException(409, { code: 'EMAIL_IN_USE', message: 'Email này đã có tài khoản.' });
}

export function registrationNotFound(): ApiException {
  return new ApiException(404, {
    code: 'REGISTRATION_NOT_FOUND',
    message: 'Lượt đăng ký này không còn dùng được. Hãy đăng ký lại.',
  });
}

export function resendTooSoon(seconds: number): ApiException {
  return new ApiException(429, {
    code: 'RESEND_TOO_SOON',
    message: `Bạn có thể gửi lại sau ${seconds} giây.`,
    retryAfterSeconds: seconds,
  });
}

export function otpLocked(): ApiException {
  return otpError('OTP_LOCKED', `Bạn đã nhập sai ${OTP_MAX_ATTEMPTS} lần. Hãy gửi lại mã mới.`);
}

export function otpError(code: 'OTP_INCORRECT' | 'OTP_EXPIRED' | 'OTP_LOCKED', message: string): ApiException {
  return new ApiException(400, { code, message });
}
