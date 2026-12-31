import { Injectable } from '@nestjs/common';
import type { Tx } from '../prisma/transaction-runner.js';

// Mọi hàm đều cần tx: khóa chỉ có tác dụng khi đếm và ghi nằm trong cùng transaction.
@Injectable()
export class RateLimitRepository {
  // Khóa theo key, giữ đến khi transaction kết thúc.
  async lock(tx: Tx, key: string): Promise<void> {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
  }

  async deleteUntil(tx: Tx, key: string, time: Date): Promise<void> {
    await tx.rateLimitHit.deleteMany({ where: { key, createdAt: { lte: time } } });
  }

  findOldest(tx: Tx, key: string, take: number): Promise<{ createdAt: Date }[]> {
    return tx.rateLimitHit.findMany({ where: { key }, orderBy: { createdAt: 'asc' }, take });
  }

  async create(tx: Tx, key: string, createdAt: Date): Promise<void> {
    await tx.rateLimitHit.create({ data: { key, createdAt } });
  }
}
