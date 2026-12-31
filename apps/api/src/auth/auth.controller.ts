import { Body, Controller, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import {
  type AuthSession,
  registerSchema,
  type Registration,
  resendOtpSchema,
  verifyOtpSchema,
} from '@thchi/shared';
import { createZodDto } from 'nestjs-zod';
import { ENV } from '../common/env.token.js';
import type { HttpRequest, HttpResponse } from '../common/http.js';
import type { Env } from '../env.js';
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from './auth.constants.js';
import { RegistrationService } from './registration.service.js';
import { SessionService } from './session.service.js';

class RegisterDto extends createZodDto(registerSchema) {}
class VerifyOtpDto extends createZodDto(verifyOtpSchema) {}
class ResendOtpDto extends createZodDto(resendOtpSchema) {}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registrations: RegistrationService,
    private readonly sessions: SessionService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Post('register')
  register(@Body() input: RegisterDto, @Req() request: HttpRequest): Promise<Registration> {
    return this.registrations.register(input, request.ip ?? 'unknown');
  }

  @Post('verify-otp')
  @HttpCode(200)
  async verifyOtp(
    @Body() input: VerifyOtpDto,
    @Res({ passthrough: true }) response: HttpResponse,
  ): Promise<AuthSession> {
    const { session, refreshToken } = await this.registrations.verify(input);
    response.cookie(REFRESH_COOKIE, refreshToken.value, {
      httpOnly: true,
      secure: this.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: REFRESH_COOKIE_PATH,
      expires: refreshToken.expiresAt,
    });
    return session;
  }

  @Post('resend-otp')
  @HttpCode(200)
  resendOtp(@Body() input: ResendOtpDto): Promise<Registration> {
    return this.registrations.resend(input);
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Req() request: HttpRequest): Promise<AuthSession> {
    return this.sessions.refresh(request.cookies[REFRESH_COOKIE]);
  }
}
