import { z } from 'zod';

export const errorCodeSchema = z.enum([
  'VALIDATION_FAILED',
  'EMAIL_IN_USE',
  'OTP_INCORRECT',
  'OTP_EXPIRED',
  'OTP_LOCKED',
  'REGISTRATION_NOT_FOUND',
  'RESEND_TOO_SOON',
  'RATE_LIMITED',
  'UNAUTHENTICATED',
  'NOT_FOUND',
  'BAD_REQUEST',
  'INTERNAL_ERROR',
]);

export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const apiErrorSchema = z.object({
  code: errorCodeSchema,
  message: z.string(),
  fields: z.record(z.string(), z.string()).optional(),
  retryAfterSeconds: z.number().int().nonnegative().optional(),
});

export type ApiError = z.infer<typeof apiErrorSchema>;
