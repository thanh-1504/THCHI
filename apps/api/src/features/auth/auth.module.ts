import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ENV } from '../../config/env.token.js';
import type { Env } from '../../config/env.js';
import { QueueModule } from '../../queue/queue.module.js';
import { RateLimitModule } from '../../rate-limit/rate-limit.module.js';
import { AuthController } from './auth.controller.js';
import { AuthSessionRepository } from './session/auth-session.repository.js';
import { PendingRegistrationRepository } from './registration/pending-registration.repository.js';
import { RegistrationService } from './registration/registration.service.js';
import { SessionService } from './session/session.service.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [
    JwtModule.registerAsync({ inject: [ENV], useFactory: (env: Env) => ({ secret: env.JWT_SECRET }) }),
    QueueModule,
    RateLimitModule,
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [
    RegistrationService,
    SessionService,
    PendingRegistrationRepository,
    AuthSessionRepository,
  ],
})
export class AuthModule {}
