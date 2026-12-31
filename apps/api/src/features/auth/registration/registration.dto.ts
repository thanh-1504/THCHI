import { registerSchema, resendOtpSchema, verifyOtpSchema } from '@thchi/shared';
import { createZodDto } from 'nestjs-zod';

export class RegisterDto extends createZodDto(registerSchema) {}
export class VerifyOtpDto extends createZodDto(verifyOtpSchema) {}
export class ResendOtpDto extends createZodDto(resendOtpSchema) {}
