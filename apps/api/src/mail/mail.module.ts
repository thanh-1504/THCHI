import { Module } from '@nestjs/common';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';
import { DevMailSender } from './dev-mail-sender.js';
import { MailSender } from './mail-sender.js';

@Module({
  providers: [
    {
      provide: MailSender,
      inject: [ENV],
      useFactory: (env: Env): MailSender => {
        if (env.NODE_ENV === 'production') {
          throw new Error('Chưa cấu hình Resend nên worker không chạy được ở production.');
        }
        return new DevMailSender();
      },
    },
  ],
  exports: [MailSender],
})
export class MailModule {}
