import { Body, Controller, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import type { AuthSession, Registration } from '@thchi/shared';
import { ENV } from '../../config/env.token.js';
import type { HttpRequest, HttpResponse } from '../../common/http.js';
import type { Env } from '../../config/env.js';
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from './auth.constants.js';
import { RegisterDto, ResendOtpDto, VerifyOtpDto } from './registration/registration.dto.js';
import { RegistrationService } from './registration/registration.service.js';
import { SessionService } from './session/session.service.js';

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
