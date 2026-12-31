import { z } from 'zod';

export const emailSchema = z
  .string('Nhập email')
  .trim()
  .toLowerCase()
  .min(1, 'Nhập email')
  .pipe(z.email('Email chưa đúng định dạng').max(254, 'Email quá dài'));

export const registerSchema = z.object({
  email: emailSchema,
  password: z
    .string('Nhập mật khẩu')
    .min(8, 'Mật khẩu cần ít nhất 8 ký tự')
    .max(128, 'Mật khẩu tối đa 128 ký tự'),
  displayName: z
    .string('Nhập tên hiển thị')
    .normalize('NFC')
    .trim()
    .min(1, 'Nhập tên hiển thị')
    .max(50, 'Tên hiển thị tối đa 50 ký tự')
    // trim() không bỏ ký tự ẩn như U+200B, nên phải có ít nhất một ký tự nhìn thấy được.
    .regex(/[^\p{C}\p{Z}\p{M}]/u, 'Nhập tên hiển thị')
    .regex(/^\P{Cc}*$/u, 'Tên hiển thị có ký tự không hợp lệ'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Trả về sau khi đăng ký hoặc gửi lại mã.
export const registrationSchema = z.object({
  registrationId: z.uuid(),
  email: z.string(),
  resendAfterSeconds: z.number().int().nonnegative(),
});

export type Registration = z.infer<typeof registrationSchema>;

export const OTP_LENGTH = 6;

export const verifyOtpSchema = z.object({
  registrationId: z.uuid('Lượt đăng ký không hợp lệ'),
  // Mã là chuỗi, vì có thể bắt đầu bằng số 0.
  code: z.string('Nhập mã gồm 6 chữ số').regex(/^[0-9]{6}$/, 'Nhập mã gồm 6 chữ số'),
});

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

export const resendOtpSchema = z.object({ registrationId: z.uuid('Lượt đăng ký không hợp lệ') });

export type ResendOtpInput = z.infer<typeof resendOtpSchema>;

export const authUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  displayName: z.string(),
  role: z.enum(['LEARNER', 'ADMIN']),
});

export type AuthUser = z.infer<typeof authUserSchema>;

export const authSessionSchema = z.object({ accessToken: z.string(), user: authUserSchema });

export type AuthSession = z.infer<typeof authSessionSchema>;
