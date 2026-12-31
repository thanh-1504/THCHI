import { Controller, Get, Logger, ServiceUnavailableException } from '@nestjs/common';
import type { Health } from '@thchi/shared';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(): Promise<Health> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'up' };
    } catch (error) {
      this.logger.error('Không kết nối được PostgreSQL', error);
      throw new ServiceUnavailableException({ status: 'error', database: 'down' } satisfies Health);
    }
  }
}
