import { Injectable } from '@nestjs/common';
import type { PendingRegistration } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Tx } from '../prisma/transaction-runner.js';

export type { PendingRegistration };

export interface NewPendingRegistration {
  email: string;
  passwordHash: string;
  displayName: string;
  otpJobId: string;
  lastSentAt: Date;
}

// Các lệnh cập nhật có điều kiện phải giữ trong một câu lệnh: tách thành đọc rồi ghi
// thì hai yêu cầu cùng lúc có thể cùng vượt qua điều kiện.
@Injectable()
export class PendingRegistrationRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(tx: Tx, data: NewPendingRegistration): Promise<PendingRegistration> {
    return tx.pendingRegistration.create({ data });
  }

  findById(id: string): Promise<PendingRegistration | null> {
    return this.prisma.pendingRegistration.findUnique({ where: { id } });
  }

  // Xóa mã cũ và gắn job mới. Trả null nếu lần gửi trước còn mới hơn sentBefore.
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

  // Trả null nếu job này không còn là job mới nhất của lượt đăng ký.
  async saveOtp(
    id: string,
    otpJobId: string,
    { otpHash, expiresAt }: { otpHash: string; expiresAt: Date },
  ): Promise<PendingRegistration | null> {
    const [row] = await this.prisma.pendingRegistration.updateManyAndReturn({
      where: { id, otpJobId },
      // Job chạy lại tạo mã mới, nên không mang theo số lần nhập sai của mã cũ.
      data: { otpHash, expiresAt, attempts: 0 },
    });
    return row ?? null;
  }

  // Trả null nếu chưa có mã, mã hết hạn hoặc đã hết lượt thử.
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

  // Trả false nếu yêu cầu khác đã xóa lượt này hoặc mã đã đổi.
  async deleteWithOtp(tx: Tx, id: string, otpHash: string): Promise<boolean> {
    const { count } = await tx.pendingRegistration.deleteMany({ where: { id, otpHash } });
    return count > 0;
  }
}
