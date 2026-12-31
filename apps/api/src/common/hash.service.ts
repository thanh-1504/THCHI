import { createHmac, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Env } from '../env.js';
import { ENV } from './env.token.js';

type Purpose = 'otp' | 'refresh-token' | 'rate-limit';

@Injectable()
export class HashService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  // Băm có khóa: mã OTP chỉ có 1 triệu khả năng nên băm thường sẽ bị dò ra nếu lộ database.
  hmac(purpose: Purpose, value: string): string {
    return createHmac('sha256', this.env.HASH_SECRET).update(`${purpose}:${value}`).digest('base64url');
  }

  matches(purpose: Purpose, value: string, hash: string): boolean {
    const actual = Buffer.from(this.hmac(purpose, value));
    const expected = Buffer.from(hash);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}
