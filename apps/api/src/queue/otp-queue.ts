import { Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { fromPrisma, PgBoss } from 'pg-boss';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';
import type { Tx } from '../prisma/transaction-runner.js';

const QUEUE = 'send-otp';
const OPTIONS = {
  retryLimit: 5,
  retryDelay: 2,
  retryBackoff: true,
  expireInSeconds: 60,
  retentionSeconds: 15 * 60,
  deleteAfterSeconds: 24 * 60 * 60,
};

export interface OtpJob {
  registrationId: string;
}

@Injectable()
export class OtpQueue implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OtpQueue.name);
  private readonly boss: PgBoss;

  constructor(@Inject(ENV) env: Env) {
    this.boss = new PgBoss({ connectionString: env.DATABASE_URL, schedule: false });
    this.boss.on('error', (error) => this.logger.error(error.message));
  }

  async onModuleInit(): Promise<void> {
    await this.boss.start();
    await this.boss.createQueue(QUEUE, OPTIONS);
  }

  async onModuleDestroy(): Promise<void> {
    await this.boss.stop();
  }

  async enqueue(tx: Tx, jobId: string, job: OtpJob): Promise<void> {
    await this.boss.send(QUEUE, job, { ...OPTIONS, id: jobId, db: fromPrisma(tx) });
  }

  async process(handler: (jobId: string, job: OtpJob) => Promise<void>): Promise<void> {
    const options = { pollingIntervalSeconds: 1, burstWhenBatchFull: true };
    await this.boss.work<OtpJob>(QUEUE, options, async (jobs) => {
      for (const { id, data } of jobs) await handler(id, data);
    });
  }
}
