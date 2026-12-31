import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { RegisterInput, Registration, ResendOtpInput, VerifyOtpInput } from '@thchi/shared';
import * as argon2 from 'argon2';
import { type ApiException, validationFailed } from '../../../common/api.exception.js';
import { Clock } from '../../../common/clock.js';
import { HashService } from '../../../common/hash.service.js';
import { TransactionRunner } from '../../../prisma/transaction-runner.js';
import { OtpQueue } from '../../../queue/otp-queue.js';
import { RateLimitService } from '../../../rate-limit/rate-limit.service.js';
import { OTP_MAX_ATTEMPTS, OTP_PER_EMAIL, REGISTER_PER_IP, RESEND_AFTER_SECONDS } from '../auth.constants.js';
import { isBannedName } from './banned-names.js';
import { PendingRegistrationRepository } from './pending-registration.repository.js';
import type { PendingRegistration } from './pending-registration.types.js';
import { emailInUse, otpError, otpLocked, registrationNotFound, resendTooSoon } from './registration.errors.js';
import type { VerifiedRegistration } from './registration.types.js';
import { SessionService } from '../session/session.service.js';
import { UsersService } from '../../users/users.service.js';

@Injectable()
export class RegistrationService {
  constructor(
    private readonly transactions: TransactionRunner,
    private readonly pendingRegistrations: PendingRegistrationRepository,
    private readonly users: UsersService,
    private readonly clock: Clock,
    private readonly hash: HashService,
    private readonly rateLimit: RateLimitService,
    private readonly otpQueue: OtpQueue,
    private readonly sessions: SessionService,
  ) {}

  async register({ email, password, displayName }: RegisterInput, ip: string): Promise<Registration> {
    if (isBannedName(displayName)) {
      throw validationFailed({ displayName: 'Tên này không được dùng. Hãy chọn tên khác.' });
    }
    await this.transactions.run((tx) => this.rateLimit.hit(tx, REGISTER_PER_IP, ip));
    await this.assertEmailIsFree(email);
    await this.transactions.run((tx) => this.rateLimit.hit(tx, OTP_PER_EMAIL, email));
    const passwordHash = await argon2.hash(password);
    const otpJobId = randomUUID();
    const registration = await this.transactions.run(async (tx) => {
      const created = await this.pendingRegistrations.create(tx, {
        email,
        passwordHash,
        displayName,
        otpJobId,
        lastSentAt: this.clock.now(),
      });
      await this.otpQueue.enqueue(tx, otpJobId, { registrationId: created.id });
      return created;
    });
    return toRegistration(registration);
  }

  async resend({ registrationId }: ResendOtpInput): Promise<Registration> {
    const current = await this.pendingRegistrations.findById(registrationId);
    if (!current) throw registrationNotFound();
    await this.assertEmailIsFree(current.email);

    const now = this.clock.now();
    const sentBefore = new Date(now.getTime() - RESEND_AFTER_SECONDS * 1000);
    const otpJobId = randomUUID();
    const updated = await this.transactions.run(async (tx) => {
      const row = await this.pendingRegistrations.restartOtp(tx, registrationId, { sentBefore, now, otpJobId });
      if (!row) return null;
      await this.rateLimit.hit(tx, OTP_PER_EMAIL, row.email);
      await this.otpQueue.enqueue(tx, otpJobId, { registrationId });
      return row;
    });
    if (!updated) throw await this.resendRejected(registrationId, now);
    return toRegistration(updated);
  }

  async verify({ registrationId, code }: VerifyOtpInput): Promise<VerifiedRegistration> {
    const attempt = await this.pendingRegistrations.countAttempt(registrationId, {
      now: this.clock.now(),
      maxAttempts: OTP_MAX_ATTEMPTS,
    });
    if (!attempt?.otpHash) throw await this.verifyRejected(registrationId);
    if (!this.hash.matches('otp', `${registrationId}:${code}`, attempt.otpHash)) {
      const left = OTP_MAX_ATTEMPTS - attempt.attempts;
      throw left > 0 ? otpError('OTP_INCORRECT', `Mã chưa đúng. Bạn còn ${left} lần thử.`) : otpLocked();
    }

    const created = await this.createUser(attempt, attempt.otpHash);
    if (!created) throw await this.verifyRejected(registrationId);
    return { session: await this.sessions.toAuthSession(created.user), refreshToken: created.refreshToken };
  }

  private createUser({ id, email, passwordHash, displayName }: PendingRegistration, otpHash: string) {
    return this.transactions.run(async (tx) => {
      if (!(await this.pendingRegistrations.deleteWithOtp(tx, id, otpHash))) return null;
      const user = await this.users.create(tx, { email, passwordHash, displayName });
      if (!user) throw emailInUse();
      return { user, refreshToken: await this.sessions.create(tx, user.id) };
    });
  }

  private async assertEmailIsFree(email: string): Promise<void> {
    if (await this.users.existsByEmail(email)) throw emailInUse();
  }

  private async resendRejected(id: string, now: Date): Promise<ApiException> {
    const row = await this.pendingRegistrations.findById(id);
    if (!row) return registrationNotFound();
    const waited = Math.floor((now.getTime() - row.lastSentAt.getTime()) / 1000);
    const seconds = Math.max(1, RESEND_AFTER_SECONDS - waited);
    return resendTooSoon(seconds);
  }

  private async verifyRejected(id: string): Promise<ApiException> {
    const row = await this.pendingRegistrations.findById(id);
    if (!row) return registrationNotFound();
    if (!row.otpHash) return otpError('OTP_INCORRECT', 'Mã chưa đúng. Hãy dùng mã trong email mới nhất.');
    if (row.attempts >= OTP_MAX_ATTEMPTS) return otpLocked();
    return otpError('OTP_EXPIRED', 'Mã đã hết hạn. Hãy gửi lại mã mới.');
  }
}

function toRegistration({ id, email }: PendingRegistration): Registration {
  return { registrationId: id, email, resendAfterSeconds: RESEND_AFTER_SECONDS };
}
