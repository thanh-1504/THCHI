import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { OTP_LENGTH } from '@thchi/shared';

@Injectable()
export class OtpGenerator {
  generate(): string {
    return randomInt(10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, '0');
  }
}
