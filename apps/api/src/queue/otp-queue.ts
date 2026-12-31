import { Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { fromPrisma, PgBoss } from 'pg-boss';
import { ENV } from '../common/env.token.js';
import type { Env } from '../env.js';
import type { Tx } from '../prisma/transaction-runner.js';

const QUEUE = 'send-otp';
const OPTIONS = {
  retryLimit: 5,
  retryDelay: 2,
  retryBackoff: true,
  expireInSeconds: 60,
  // Worker dừng lâu thì bỏ job cũ, không gửi mã khi khách đã đi.
  retentionSeconds: 15 * 60,
  deleteAfterSeconds: 24 * 60 * 60,
};

// Job chỉ mang id đăng ký, không mang mã OTP (US-101, Q4).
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

  // Chờ job đang chạy xong trước khi Prisma ngắt kết nối ở onApplicationShutdown.
  async onModuleDestroy(): Promise<void> {
    await this.boss.stop();
  }

  // Ghi job trong cùng transaction với lượt đăng ký: có cả hai hoặc không có gì.
  async enqueue(tx: Tx, jobId: string, job: OtpJob): Promise<void> {
    await this.boss.send(QUEUE, job, { ...OPTIONS, id: jobId, db: fromPrisma(tx) });
  }

  async process(handler: (jobId: string, job: OtpJob) => Promise<void>): Promise<void> {
    // Còn job thì lấy tiếp ngay, không chờ chu kỳ sau, để nhiều người đăng ký cùng lúc vẫn nhận mã nhanh.
    const options = { pollingIntervalSeconds: 1, burstWhenBatchFull: true };
    await this.boss.work<OtpJob>(QUEUE, options, async (jobs) => {
      for (const { id, data } of jobs) await handler(id, data);
    });
  }
}
