import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Tx } from '../../../prisma/transaction-runner.js';
import type { NewPendingRegistration, PendingRegistration } from './pending-registration.types.js';

@Injectable()
export class PendingRegistrationRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(tx: Tx, data: NewPendingRegistration): Promise<PendingRegistration> {
    return tx.pendingRegistration.create({ data });
  }

  findById(id: string): Promise<PendingRegistration | null> {
    return this.prisma.pendingRegistration.findUnique({ where: { id } });
  }

  async restartOtp(
    tx: Tx,
    id: string,
    { sentBefore, now, otpJobId }: { sentBefore: Date; now: Date; otpJobId: string },
  ): Promise<PendingRegistration | null> {
    const [row] = await tx.pendingRegistration.updateManyAndReturn({
      where: { id, lastSentAt: { lte: sentBefore } },
      data: { otpHash: null, expiresAt: null, attempts: 0, lastSentAt: now, otpJobId },
    });
    return row ?? null;
  }

  async saveOtp(
    id: string,
    otpJobId: string,
    { otpHash, expiresAt }: { otpHash: string; expiresAt: Date },
  ): Promise<PendingRegistration | null> {
    const [row] = await this.prisma.pendingRegistration.updateManyAndReturn({
      where: { id, otpJobId },
      data: { otpHash, expiresAt, attempts: 0 },
    });
    return row ?? null;
  }

  async countAttempt(
    id: string,
    { now, maxAttempts }: { now: Date; maxAttempts: number },
  ): Promise<PendingRegistration | null> {
    const [row] = await this.prisma.pendingRegistration.updateManyAndReturn({
      where: { id, otpHash: { not: null }, expiresAt: { gt: now }, attempts: { lt: maxAttempts } },
      data: { attempts: { increment: 1 } },
    });
    return row ?? null;
  }

  async deleteWithOtp(tx: Tx, id: string, otpHash: string): Promise<boolean> {
    const { count } = await tx.pendingRegistration.deleteMany({ where: { id, otpHash } });
    return count > 0;
  }
}
