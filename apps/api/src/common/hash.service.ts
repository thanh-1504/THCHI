import { createHmac, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Env } from '../config/env.js';
import { ENV } from '../config/env.token.js';
import type { HashPurpose } from './hash.types.js';

@Injectable()
export class HashService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  hmac(purpose: HashPurpose, value: string): string {
    return createHmac('sha256', this.env.HASH_SECRET).update(`${purpose}:${value}`).digest('base64url');
  }

  matches(purpose: HashPurpose, value: string, hash: string): boolean {
    const actual = Buffer.from(this.hmac(purpose, value));
    const expected = Buffer.from(hash);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}
