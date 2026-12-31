import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SchedulerModule } from './scheduler/scheduler.module.js';

@Module({
  imports: [PrismaModule, SchedulerModule],
  controllers: [HealthController],
})
export class AppModule {}
