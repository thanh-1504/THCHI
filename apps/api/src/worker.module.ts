import { Module } from '@nestjs/common';
import { OtpGenerator } from './features/auth/registration/otp-generator.js';
import { SendOtpJob } from './features/auth/registration/send-otp.job.js';
import { PendingRegistrationRepository } from './features/auth/registration/pending-registration.repository.js';
import { CommonModule } from './common/common.module.js';
import { MailModule } from './mail/mail.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { QueueModule } from './queue/queue.module.js';

@Module({
  imports: [CommonModule, PrismaModule, QueueModule, MailModule],
  providers: [OtpGenerator, SendOtpJob, PendingRegistrationRepository],
})
export class WorkerModule {}
