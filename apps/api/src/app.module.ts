import { Module } from '@nestjs/common';
import { AuthModule } from './features/auth/auth.module.js';
import { CommonModule } from './common/common.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SchedulerModule } from './scheduler/scheduler.module.js';

@Module({
  imports: [CommonModule, PrismaModule, SchedulerModule, AuthModule],
})
export class AppModule {}
