import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthSession } from '@thchi/shared';
import { ApiException } from '../common/api.exception.js';
import { Clock } from '../common/clock.js';
import { HashService } from '../common/hash.service.js';
import type { Tx } from '../prisma/transaction-runner.js';
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_MS } from './auth.constants.js';
import { AuthSessionRepository } from './auth-session.repository.js';
import type { User } from './user.repository.js';

export interface RefreshToken {
  value: string;
  expiresAt: Date;
}

@Injectable()
export class SessionService {
  constructor(
    private readonly authSessions: AuthSessionRepository,
    private readonly jwt: JwtService,
    private readonly clock: Clock,
    private readonly hash: HashService,
  ) {}

  async create(tx: Tx, userId: string): Promise<RefreshToken> {
    const value = randomBytes(32).toString('base64url');
    const expiresAt = new Date(this.clock.now().getTime() + REFRESH_TOKEN_TTL_MS);
    await this.authSessions.create(tx, {
      userId,
      expiresAt,
      refreshTokenHash: this.hash.hmac('refresh-token', value),
    });
    return { value, expiresAt };
  }

  // Refresh token không đổi sau mỗi lần dùng, để mở nhiều tab không bị đăng xuất nhầm.
  async refresh(token: string | undefined): Promise<AuthSession> {
    const user = token
      ? await this.authSessions.findActiveUser(this.hash.hmac('refresh-token', token), this.clock.now())
      : null;
    if (!user) throw new ApiException(401, { code: 'UNAUTHENTICATED', message: 'Bạn cần đăng nhập.' });
    return this.toAuthSession(user);
  }

  async toAuthSession({ id, email, displayName, role }: User): Promise<AuthSession> {
    const accessToken = await this.jwt.signAsync({ sub: id, role }, { expiresIn: ACCESS_TOKEN_TTL_SECONDS });
    return { accessToken, user: { id, email, displayName, role } };
  }
}
