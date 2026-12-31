import { Module } from '@nestjs/common';
import { OtpQueue } from './otp-queue.js';

@Module({ providers: [OtpQueue], exports: [OtpQueue] })
export class QueueModule {}
