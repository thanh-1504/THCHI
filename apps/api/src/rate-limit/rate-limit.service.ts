import { Injectable } from '@nestjs/common';
import { ApiException } from '../common/api.exception.js';
import { Clock } from '../common/clock.js';
import { HashService } from '../common/hash.service.js';
import type { Tx } from '../prisma/transaction-runner.js';
import { RateLimitRepository } from './rate-limit.repository.js';

export interface RateLimitRule {
  name: string;
  limit: number;
  windowSeconds: number;
}

@Injectable()
export class RateLimitService {
  constructor(
    private readonly clock: Clock,
    private readonly hash: HashService,
    private readonly hits: RateLimitRepository,
  ) {}

  // Đếm theo cửa sổ trượt. Gọi trong transaction: khóa theo key giữ đến khi transaction kết thúc,
  // nên hai yêu cầu cùng lúc không vượt được giới hạn. Lần bị từ chối không được tính.
  async hit(tx: Tx, rule: RateLimitRule, subject: string): Promise<void> {
    const key = this.hash.hmac('rate-limit', `${rule.name}:${subject}`);
    await this.hits.lock(tx, key);

    const now = this.clock.now();
    const windowMs = rule.windowSeconds * 1000;
    await this.hits.deleteUntil(tx, key, new Date(now.getTime() - windowMs));

    const hits = await this.hits.findOldest(tx, key, rule.limit);
    const oldest = hits[0];
    if (oldest && hits.length >= rule.limit) {
      const seconds = Math.max(1, Math.ceil((oldest.createdAt.getTime() + windowMs - now.getTime()) / 1000));
      throw new ApiException(429, {
        code: 'RATE_LIMITED',
        message: `Bạn đã thử quá nhiều lần. Hãy thử lại sau ${Math.ceil(seconds / 60)} phút.`,
        retryAfterSeconds: seconds,
      });
    }
    await this.hits.create(tx, key, now);
  }
}
