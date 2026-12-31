import type { RateLimitRule } from '../rate-limit/rate-limit.service.js';

export const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const RESEND_AFTER_SECONDS = 60;

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const REFRESH_COOKIE = 'thchi_refresh';
export const REFRESH_COOKIE_PATH = '/api/auth';

// US-101, Q3.
export const OTP_PER_EMAIL: RateLimitRule = { name: 'otp-email', limit: 5, windowSeconds: 15 * 60 };
export const REGISTER_PER_IP: RateLimitRule = { name: 'register-ip', limit: 20, windowSeconds: 60 * 60 };
