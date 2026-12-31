import { Injectable } from '@nestjs/common';
import { Prisma, type User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Tx } from '../prisma/transaction-runner.js';

export type { User };

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async existsByEmail(email: string): Promise<boolean> {
    return (await this.prisma.user.findUnique({ where: { email }, select: { id: true } })) !== null;
  }

  // Trả null nếu email đã có tài khoản. Khi đó PostgreSQL đã hủy transaction, nên nơi gọi phải ném lỗi để thoát ra.
  async create(
    tx: Tx,
    data: { email: string; passwordHash: string; displayName: string },
  ): Promise<User | null> {
    try {
      return await tx.user.create({ data });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null;
      throw error;
    }
  }
}
