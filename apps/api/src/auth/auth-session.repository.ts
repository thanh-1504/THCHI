import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Tx } from '../prisma/transaction-runner.js';
import type { User } from './user.repository.js';

@Injectable()
export class AuthSessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(tx: Tx, data: { userId: string; refreshTokenHash: string; expiresAt: Date }): Promise<void> {
    await tx.authSession.create({ data });
  }

  // Người dùng của phiên chưa thu hồi, chưa hết hạn và tài khoản đang hoạt động.
  async findActiveUser(refreshTokenHash: string, now: Date): Promise<User | null> {
    const session = await this.prisma.authSession.findUnique({
      where: { refreshTokenHash, revokedAt: null, expiresAt: { gt: now }, user: { status: 'ACTIVE' } },
      include: { user: true },
    });
    return session?.user ?? null;
  }
}
