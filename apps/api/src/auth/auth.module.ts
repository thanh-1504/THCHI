import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ENV } from '../common/env.token.js';
import type { Env } from '../env.js';
import { QueueModule } from '../queue/queue.module.js';
import { RateLimitModule } from '../rate-limit/rate-limit.module.js';
import { AuthController } from './auth.controller.js';
import { AuthSessionRepository } from './auth-session.repository.js';
import { PendingRegistrationRepository } from './pending-registration.repository.js';
import { RegistrationService } from './registration.service.js';
import { SessionService } from './session.service.js';
import { UserRepository } from './user.repository.js';

@Module({
  imports: [
    JwtModule.registerAsync({ inject: [ENV], useFactory: (env: Env) => ({ secret: env.JWT_SECRET }) }),
    QueueModule,
    RateLimitModule,
  ],
  controllers: [AuthController],
  providers: [
    RegistrationService,
    SessionService,
    PendingRegistrationRepository,
    UserRepository,
    AuthSessionRepository,
  ],
})
export class AuthModule {}
