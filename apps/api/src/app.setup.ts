import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import { ENV } from './common/env.token.js';
import type { Env } from './env.js';

// Cấu hình dùng chung cho main.ts và test.
export function setupApp(app: INestApplication): Env {
  const env = app.get<Env>(ENV);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: env.WEB_ORIGIN, credentials: true });
  app.use(cookieParser());
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableShutdownHooks();
  return env;
}
