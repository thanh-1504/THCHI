import { Module } from '@nestjs/common';
import { OtpGenerator } from './auth/otp-generator.js';
import { OtpWorker } from './auth/otp-worker.js';
import { PendingRegistrationRepository } from './auth/pending-registration.repository.js';
import { CommonModule } from './common/common.module.js';
import { MailModule } from './mail/mail.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { QueueModule } from './queue/queue.module.js';

// Tiến trình chạy job nền, tách khỏi API (thiết kế kỹ thuật 2).
@Module({
  imports: [CommonModule, PrismaModule, QueueModule, MailModule],
  providers: [OtpGenerator, OtpWorker, PendingRegistrationRepository],
})
export class WorkerModule {}
