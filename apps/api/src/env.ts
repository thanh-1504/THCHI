import { existsSync } from 'node:fs';
import { z } from 'zod';

const secret = (name: string) =>
  z.string(`Thiếu ${name}, xem .env.example`).min(32, `${name} cần ít nhất 32 ký tự, xem .env.example`);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'Thiếu DATABASE_URL, xem .env.example'),
  PORT: z.coerce.number().int().positive().default(3000),
  WEB_ORIGIN: z.url().default('http://localhost:5173'),
  // Ký access token.
  JWT_SECRET: secret('JWT_SECRET'),
  // Khóa HMAC cho mã OTP, refresh token và khóa giới hạn gọi.
  HASH_SECRET: secret('HASH_SECRET'),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(): Env {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Cấu hình không hợp lệ:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
