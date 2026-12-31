import { existsSync } from 'node:fs';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'Thiếu DATABASE_URL, xem .env.example'),
  PORT: z.coerce.number().int().positive().default(3000),
  WEB_ORIGIN: z.url().default('http://localhost:5173'),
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
