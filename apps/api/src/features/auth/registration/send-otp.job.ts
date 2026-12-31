import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { Clock } from '../../../common/clock.js';
import { HashService } from '../../../common/hash.service.js';
import { MailSender } from '../../../mail/mail-sender.js';
import { OtpQueue } from '../../../queue/otp-queue.js';
import { OTP_TTL_MS } from '../auth.constants.js';
import { OtpGenerator } from './otp-generator.js';
import { otpMail } from './otp-mail.js';
import { PendingRegistrationRepository } from './pending-registration.repository.js';

@Injectable()
export class SendOtpJob implements OnApplicationBootstrap {
  private readonly logger = new Logger(SendOtpJob.name);

  constructor(
    private readonly pendingRegistrations: PendingRegistrationRepository,
    private readonly clock: Clock,
    private readonly hash: HashService,
    private readonly generator: OtpGenerator,
    private readonly mail: MailSender,
    private readonly queue: OtpQueue,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.queue.process((jobId, { registrationId }) => this.sendOtp(jobId, registrationId));
  }

  private async sendOtp(jobId: string, registrationId: string): Promise<void> {
    const code = this.generator.generate();
    const registration = await this.pendingRegistrations.saveOtp(registrationId, jobId, {
      otpHash: this.hash.hmac('otp', `${registrationId}:${code}`),
      expiresAt: new Date(this.clock.now().getTime() + OTP_TTL_MS),
    });
    if (!registration) return;

    try {
      await this.mail.send(otpMail(registration.email, code));
    } catch {
      this.logger.warn(`Không gửi được mã cho lượt đăng ký ${registrationId}, sẽ thử lại.`);
      throw new Error('Không gửi được email mã xác nhận.');
    }
  }
}
