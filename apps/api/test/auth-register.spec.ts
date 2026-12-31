import { existsSync } from 'node:fs';
import { ConsoleLogger, type INestApplication, type INestApplicationContext, type LoggerService } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { apiErrorSchema, authSessionSchema, registrationSchema } from '@thchi/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mail } from '../src/mail/mail-sender.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';

if (existsSync('.env')) process.loadEnvFile('.env');
const url = process.env.TEST_DATABASE_URL;
if (url && url === process.env.DATABASE_URL) throw new Error('TEST_DATABASE_URL phải khác database dev.');

const PASSWORD = 'mat-khau-bi-mat-8472';
const SECOND = 1000;
const MINUTE = 60 * SECOND;

// Đồng hồ, mã OTP và hộp thư giả; API, worker, pg-boss và PostgreSQL là thật.
const clock = { offset: 0, now: () => new Date(Date.now() + clock.offset) };
// Đặt giờ cố định để kiểm tra đúng ranh giới từng giây.
const freeze = (time: number) => vi.spyOn(clock, 'now').mockImplementation(() => new Date(time));
const otp = { next: null as string | null, generate: () => otp.next ?? otp.random(), random: () => String(Math.floor(Math.random() * 1e6)).padStart(6, '0') };
const mailbox = {
  sent: [] as Mail[],
  failures: 0,
  async send(mail: Mail): Promise<void> {
    if (mailbox.failures > 0) {
      mailbox.failures -= 1;
      throw new Error(`Gửi lỗi: ${mail.text}`);
    }
    mailbox.sent.push(mail);
  },
};

// Test của Nest chỉ ghi lỗi; truyền logger khi cần soi log.
async function start(logger?: LoggerService): Promise<{
  app: INestApplication;
  worker: INestApplicationContext;
  startWorker: () => Promise<INestApplicationContext>;
  base: string;
}> {
  const { AppModule } = await import('../src/app.module.js');
  const { WorkerModule } = await import('../src/worker.module.js');
  const { setupApp } = await import('../src/app.setup.js');
  const { Clock } = await import('../src/common/clock.js');
  const { MailSender } = await import('../src/mail/mail-sender.js');
  const { OtpGenerator } = await import('../src/auth/otp-generator.js');

  const builder = (module: unknown) => {
    const testing = Test.createTestingModule({ imports: [module as typeof AppModule] }).overrideProvider(Clock).useValue(clock);
    return logger ? testing.setLogger(logger) : testing;
  };
  const api = await builder(AppModule).compile();
  const app = api.createNestApplication();
  setupApp(app);
  await app.listen(0, '127.0.0.1');
  const startWorker = async () => {
    const started = await builder(WorkerModule)
      .overrideProvider(MailSender).useValue(mailbox)
      .overrideProvider(OtpGenerator).useValue(otp)
      .compile();
    return started.init();
  };
  return { app, startWorker, worker: await startWorker(), base: await app.getUrl() };
}

describe.skipIf(!url)('US-101: đăng ký bằng email và OTP', () => {
  let app: INestApplication;
  let worker: INestApplicationContext;
  let startWorker: () => Promise<INestApplicationContext>;
  let base: string;
  let prisma: PrismaService;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    ({ app, worker, startWorker, base } = await start());
    const { PrismaService: Service } = await import('../src/prisma/prisma.service.js');
    prisma = app.get(Service);
  }, 60_000);

  afterAll(async () => {
    await worker?.close();
    await app?.close();
  });

  beforeEach(async () => {
    vi.restoreAllMocks();
    clock.offset = 0;
    otp.next = null;
    mailbox.sent = [];
    mailbox.failures = 0;
    // Database test riêng: dọn dữ liệu của lần chạy trước.
    await prisma.pendingRegistration.deleteMany();
    await prisma.user.deleteMany();
    await prisma.rateLimitHit.deleteMany();
  });

  const post = async (path: string, body: unknown = {}, cookie?: string) => {
    const response = await fetch(`${base}/api/auth/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    });
    return { status: response.status, headers: response.headers, body: (await response.json()) as unknown };
  };
  const form = (email: string, more: Record<string, unknown> = {}) => ({ email, password: PASSWORD, displayName: 'Minh Anh', ...more });
  const errorOf = (response: { body: unknown }) => apiErrorSchema.strict().parse(response.body);

  const waitForMails = (count: number, timeout = 8000) =>
    vi.waitFor(() => expect(mailbox.sent).toHaveLength(count), { timeout, interval: 50 });
  const lastCode = () => /\b\d{6}\b/.exec(mailbox.sent.at(-1)?.text ?? '')?.[0] ?? '';
  const otherThan = (...codes: string[]) => ['111111', '222222', '333333'].find((code) => !codes.includes(code)) ?? '';

  // Đăng ký và chờ email; trả về id cùng mã vừa nhận.
  const register = async (email: string, more: Record<string, unknown> = {}) => {
    const before = mailbox.sent.length;
    const response = await post('register', form(email, more));
    expect(response.status).toBe(201);
    const { registrationId } = registrationSchema.strict().parse(response.body);
    await waitForMails(before + 1);
    return { registrationId, code: lastCode() };
  };
  const signUp = async (email: string, more: Record<string, unknown> = {}) => {
    const response = await post('verify-otp', await register(email, more));
    expect(response.status).toBe(200);
    return response;
  };
  const refreshCookie = (response: { headers: Headers }) => response.headers.getSetCookie().find((c) => c.startsWith('thchi_refresh=')) ?? '';
  const cookiePair = (response: { headers: Headers }) => refreshCookie(response).split(';')[0] ?? '';

  it('D1 US-101: đăng ký hợp lệ tạo 1 lượt chờ, 0 tài khoản và 1 email có mã 6 số', async () => {
    const { code } = await register('d1@example.com');
    expect(code).toMatch(/^\d{6}$/);
    expect(mailbox.sent.map((mail) => mail.to)).toEqual(['d1@example.com']);
    expect(await prisma.pendingRegistration.count()).toBe(1);
    expect(await prisma.user.count()).toBe(0);
  });

  it('D2 US-101: mã đúng tạo tài khoản và đăng nhập; refresh token chỉ nằm trong cookie httpOnly', async () => {
    const response = await signUp('d2@example.com');
    const session = authSessionSchema.strict().parse(response.body);
    expect(session.user).toMatchObject({ email: 'd2@example.com', displayName: 'Minh Anh', role: 'LEARNER' });
    expect(session.accessToken.split('.')).toHaveLength(3);

    const cookie = refreshCookie(response);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/api\/auth/i);
    const token = cookiePair(response).split('=')[1] ?? '';
    expect(token.length).toBeGreaterThan(30);
    expect(JSON.stringify(response.body)).not.toContain(token);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.pendingRegistration.count()).toBe(0);
  });

  it('D3 US-101 E1: mã được nhận ở 4 phút 59 giây và bị từ chối ở 5 phút', async () => {
    const start = Date.now();
    freeze(start);
    const inTime = await register('d3-a@example.com');
    const late = await register('d3-b@example.com');

    freeze(start + 5 * MINUTE);
    const rejected = await post('verify-otp', late);
    expect(rejected.status).toBe(400);
    expect(errorOf(rejected).code).toBe('OTP_EXPIRED');

    freeze(start + 4 * MINUTE + 59 * SECOND);
    expect((await post('verify-otp', inTime)).status).toBe(200);
  });

  it('D4 US-101 E2: sai 5 lần thì mã đúng cũng bị từ chối', async () => {
    const { registrationId, code } = await register('d4@example.com');
    const wrong = { registrationId, code: otherThan(code) };
    for (let left = 4; left > 0; left -= 1) {
      const error = errorOf(await post('verify-otp', wrong));
      expect(error.code).toBe('OTP_INCORRECT');
      expect(error.message).toContain(`${left} lần`);
    }
    expect(errorOf(await post('verify-otp', wrong)).code).toBe('OTP_LOCKED');
    expect(errorOf(await post('verify-otp', { registrationId, code })).code).toBe('OTP_LOCKED');
    expect(await prisma.user.count()).toBe(0);
  });

  it('D4 US-101 E2: gửi dồn dập cùng lúc cũng chỉ được thử 5 lần', async () => {
    const { registrationId, code } = await register('d4-b@example.com');
    const wrong = { registrationId, code: otherThan(code) };
    const responses = await Promise.all(Array.from({ length: 12 }, () => post('verify-otp', wrong)));
    expect(responses.filter((response) => errorOf(response).code === 'OTP_INCORRECT')).toHaveLength(4);
    expect(errorOf(await post('verify-otp', { registrationId, code })).code).toBe('OTP_LOCKED');
  });

  it('D5 US-101 E3: gửi lại bị từ chối ở 59 giây và được nhận ở 60 giây', async () => {
    const start = Date.now();
    freeze(start);
    const { registrationId } = await register('d5@example.com');

    freeze(start + 59 * SECOND);
    const early = await post('resend-otp', { registrationId });
    expect(early.status).toBe(429);
    expect(errorOf(early)).toMatchObject({ code: 'RESEND_TOO_SOON', retryAfterSeconds: 1 });

    freeze(start + 60 * SECOND);
    const response = await post('resend-otp', { registrationId });
    expect(response.status).toBe(200);
    expect(registrationSchema.parse(response.body)).toMatchObject({ registrationId, resendAfterSeconds: 60 });
    await waitForMails(2);
  });

  it('D6 US-101 E4: sau khi gửi lại, mã cũ bị từ chối và mã mới được nhận', async () => {
    otp.next = '123456';
    const { registrationId, code: oldCode } = await register('d6@example.com');
    clock.offset = 60 * SECOND;
    otp.next = '654321';
    await post('resend-otp', { registrationId });
    // Mã cũ hết hiệu lực ngay, kể cả khi worker chưa gửi mã mới.
    expect(errorOf(await post('verify-otp', { registrationId, code: oldCode })).code).toBe('OTP_INCORRECT');
    await waitForMails(2);
    expect(errorOf(await post('verify-otp', { registrationId, code: oldCode })).code).toBe('OTP_INCORRECT');
    expect((await post('verify-otp', { registrationId, code: lastCode() })).status).toBe(200);
  });

  it('D6 US-101 E4: gửi lại khi job cũ chưa chạy thì worker chỉ gửi mã của job mới nhất', async () => {
    await worker.close();
    let registrationId = '';
    try {
      registrationId = registrationSchema.parse((await post('register', form('d6-b@example.com'))).body).registrationId;
      clock.offset = 60 * SECOND;
      expect((await post('resend-otp', { registrationId })).status).toBe(200);
    } finally {
      worker = await startWorker();
    }
    // Chờ worker xử lý xong cả hai job rồi mới đếm email.
    await vi.waitFor(async () => {
      const jobs = await prisma.$queryRaw<{ state: string }[]>`
        SELECT state::text FROM pgboss.job WHERE data->>'registrationId' = ${registrationId}`;
      expect(jobs.map(({ state }) => state)).toEqual(['completed', 'completed']);
    }, { timeout: 8000, interval: 100 });
    expect(mailbox.sent).toHaveLength(1);
    expect((await post('verify-otp', { registrationId, code: lastCode() })).status).toBe(200);
  });

  it('D7 US-101 E5: dùng mã lần thứ hai bị từ chối và vẫn chỉ có 1 tài khoản', async () => {
    const input = await register('d7@example.com');
    expect((await post('verify-otp', input)).status).toBe(200);
    const second = await post('verify-otp', input);
    expect(second.status).toBe(404);
    expect(errorOf(second).code).toBe('REGISTRATION_NOT_FOUND');
    expect(await prisma.user.count()).toBe(1);
  });

  it('D8 US-101 E6: bỏ dở rồi đăng ký lại cùng email và xác minh được', async () => {
    await register('d8@example.com');
    expect(await prisma.user.count()).toBe(0);
    await signUp('d8@example.com');
    expect(await prisma.user.count()).toBe(1);
  });

  it('D9 US-101 E7: email đã có tài khoản thì báo lỗi và không gửi email', async () => {
    await signUp('d9@example.com');
    const response = await post('register', form('d9@example.com'));
    expect(response.status).toBe(409);
    expect(errorOf(response).code).toBe('EMAIL_IN_USE');
    // Chờ quá một chu kỳ lấy job của worker để chắc chắn không có email thứ hai.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    expect(mailbox.sent).toHaveLength(1);
    expect(await prisma.pendingRegistration.count()).toBe(0);
  });

  it('D10 US-101 E8: chữ hoa và khoảng trắng quanh email không tạo email khác', async () => {
    await signUp('A@x.com');
    expect((await prisma.user.findFirstOrThrow()).email).toBe('a@x.com');
    expect(errorOf(await post('register', form(' a@x.com '))).code).toBe('EMAIL_IN_USE');
  });

  it('D11 US-101 BR-45: tên cấm bị chặn, tên thật gần giống được nhận', async () => {
    for (const displayName of ['Admin', 'QUẢN TRỊ', 'thchi', 'Admin Hà', 'Ban  Quản Trị', 'Ad\u200bmin', 'QUẢN TRỊ'.normalize('NFD')]) {
      const response = await post('register', form('d11@example.com', { displayName }));
      expect(response.status, displayName).toBe(400);
      expect(errorOf(response).fields, displayName).toHaveProperty('displayName');
    }
    expect(await prisma.pendingRegistration.count()).toBe(0);
    for (const displayName of ['Quân Trí', 'Badminton']) {
      expect((await post('register', form('d11@example.com', { displayName }))).status, displayName).toBe(201);
    }
  });

  it('D12 US-101 BR-45: hai tài khoản được trùng tên hiển thị', async () => {
    await signUp('d12-a@example.com', { displayName: 'Trùng Tên' });
    await signUp('d12-b@example.com', { displayName: 'Trùng Tên' });
    expect(await prisma.user.count({ where: { displayName: 'Trùng Tên' } })).toBe(2);
  });

  it('D13 US-101 E12: hai lần xác minh đúng cùng lúc chỉ tạo 1 tài khoản', async () => {
    const input = await register('d13@example.com');
    const responses = await Promise.all([post('verify-otp', input), post('verify-otp', input)]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 404]);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.authSession.count()).toBe(1);
  });

  it('D14 US-101 E13: mã của lượt này không dùng được cho lượt khác cùng email', async () => {
    otp.next = '123456';
    const owner = await register('d14@example.com', { displayName: 'Chủ email' });
    otp.next = '654321';
    const other = await register('d14@example.com', { displayName: 'Người khác' });
    expect(errorOf(await post('verify-otp', { registrationId: owner.registrationId, code: other.code })).code).toBe('OTP_INCORRECT');
    expect(errorOf(await post('verify-otp', { registrationId: other.registrationId, code: owner.code })).code).toBe('OTP_INCORRECT');
    expect((await post('verify-otp', owner)).status).toBe(200);
    expect((await prisma.user.findFirstOrThrow()).displayName).toBe('Chủ email');
    // Lượt còn lại không tạo được tài khoản thứ hai.
    expect(errorOf(await post('verify-otp', other)).code).toBe('EMAIL_IN_USE');
    expect(await prisma.user.count()).toBe(1);
  });

  it('D15 US-101 E14: mã bắt đầu bằng 0 được nhận', async () => {
    otp.next = '012345';
    const { registrationId, code } = await register('d15@example.com');
    expect(code).toBe('012345');
    expect((await post('verify-otp', { registrationId, code })).status).toBe(200);
  });

  it('D16 US-101 E15: gửi lỗi lần đầu thì worker thử lại và email được gửi', async () => {
    mailbox.failures = 1;
    otp.next = '123456';
    const response = await post('register', form('d16@example.com'));
    const { registrationId } = registrationSchema.parse(response.body);
    await vi.waitFor(() => expect(mailbox.failures).toBe(0), { timeout: 5000, interval: 20 });
    // Nhập sai khi mã đầu chưa đến: mã gửi lại vẫn có đủ 5 lần thử.
    expect(errorOf(await post('verify-otp', { registrationId, code: '000001' })).code).toBe('OTP_INCORRECT');
    await waitForMails(1, 20_000);
    expect((await prisma.pendingRegistration.findUniqueOrThrow({ where: { id: registrationId } })).attempts).toBe(0);
    expect((await post('verify-otp', { registrationId, code: lastCode() })).status).toBe(200);
  }, 30_000);

  it('D17 US-101 E18: mật khẩu và tên sai độ dài bị từ chối kèm tên trường', async () => {
    const cases = [
      { more: { password: 'a'.repeat(7) }, field: 'password' },
      { more: { password: 'a'.repeat(129) }, field: 'password' },
      { more: { displayName: '   ' }, field: 'displayName' },
      { more: { displayName: 'a'.repeat(51) }, field: 'displayName' },
      { more: { displayName: '\u200b' }, field: 'displayName' },
      { more: { displayName: 'Minh\u0000Anh' }, field: 'displayName' },
    ];
    for (const { more, field } of cases) {
      const response = await post('register', form('d17@example.com', more));
      expect(response.status).toBe(400);
      const error = errorOf(response);
      expect(error.code).toBe('VALIDATION_FAILED');
      expect(Object.keys(error.fields ?? {})).toEqual([field]);
    }
    expect((await post('register', form('d17@example.com', { password: 'a'.repeat(8), displayName: 'a'.repeat(50) }))).status).toBe(201);
    expect((await post('register', form('d17@example.com', { password: 'a'.repeat(128) }))).status).toBe(201);
  });

  it('D18 US-101 E19: mã thứ 6 của một email trong 15 phút bị từ chối', async () => {
    const start = Date.now();
    freeze(start);
    const { registrationId } = await register('d18@example.com');
    for (let count = 0; count < 4; count += 1) {
      expect((await post('register', form('d18@example.com'))).status).toBe(201);
    }
    const sixth = await post('register', form('d18@example.com'));
    expect(sixth.status).toBe(429);
    expect(errorOf(sixth)).toMatchObject({ code: 'RATE_LIMITED', retryAfterSeconds: 15 * 60 });
    expect(sixth.headers.get('Retry-After')).toBe('900');

    // Gửi lại mã cũng tính vào cùng giới hạn, và lần bị từ chối không làm mất mã đang có.
    freeze(start + MINUTE);
    expect(errorOf(await post('resend-otp', { registrationId })).code).toBe('RATE_LIMITED');
    expect((await prisma.pendingRegistration.findUniqueOrThrow({ where: { id: registrationId } })).otpHash).not.toBeNull();

    freeze(start + 15 * MINUTE);
    expect((await post('resend-otp', { registrationId })).status).toBe(200);
  });

  it('D18 US-101 E19: lượt đăng ký thứ 21 từ một IP trong một giờ bị từ chối, kể cả khi gửi cùng lúc', async () => {
    const responses = await Promise.all(Array.from({ length: 21 }, (_, index) => post('register', form(`d18-${index}@example.com`))));
    expect(responses.filter((response) => response.status === 201)).toHaveLength(20);
    const rejected = responses.filter((response) => response.status === 429);
    expect(rejected.map((response) => errorOf(response).code)).toEqual(['RATE_LIMITED']);
    clock.offset = 60 * MINUTE;
    expect((await post('register', form('d18-sau@example.com'))).status).toBe(201);
  }, 30_000);

  it('D19 US-101: database, kể cả bảng pg-boss, không có mật khẩu, OTP hay refresh token dạng gốc', async () => {
    const dumpDatabase = async () => {
      const tables = await prisma.$queryRaw<{ name: string }[]>`
        SELECT format('%I.%I', schemaname, tablename) AS name FROM pg_tables WHERE schemaname IN ('public', 'pgboss')`;
      const rows = await Promise.all(
        tables.map(({ name }) => prisma.$queryRawUnsafe<{ row: string }[]>(`SELECT row_to_json(t)::text AS row FROM ${name} t`)),
      );
      return rows.flat().map(({ row }) => row).join('\n');
    };

    mailbox.failures = 1;
    otp.next = '907351';
    const pending = await post('register', form('d19@example.com'));
    const { registrationId } = registrationSchema.parse(pending.body);
    // Soi ngay lúc job chờ thử lại, vì pg-boss xóa nội dung lỗi khi job chạy xong.
    const whileRetrying = await vi.waitFor(async () => {
      const dump = await dumpDatabase();
      expect(dump.includes('Không gửi được email mã xác nhận.')).toBe(true);
      return dump;
    }, { timeout: 5000, interval: 100 });
    await waitForMails(1, 20_000);
    const token = cookiePair(await signUp('d19-b@example.com')).split('=')[1] ?? '';
    const afterSignUp = await dumpDatabase();

    for (const dump of [whileRetrying, afterSignUp]) {
      // Bản dump phải có cả bảng của app lẫn job của pg-boss.
      expect(dump.includes('d19@example.com')).toBe(true);
      expect(dump.includes(`"registrationId": "${registrationId}"`)).toBe(true);
      expect(dump.includes(PASSWORD)).toBe(false);
      // Mã đứng riêng, không tính dãy số trùng tình cờ trong id hay giờ.
      expect(/(?<![0-9a-zA-Z.-])907351(?![0-9a-zA-Z-])/.test(dump)).toBe(false);
      expect(token.length > 30 && dump.includes(token)).toBe(false);
    }
  }, 30_000);

  it('D19 US-101: với NODE_ENV=production, OTP không ra log và worker không chạy khi chưa có Resend', async () => {
    const written: string[] = [];
    const capture = (chunk: unknown) => {
      written.push(String(chunk));
      return true;
    };
    vi.spyOn(process.stdout, 'write').mockImplementation(capture);
    vi.spyOn(process.stderr, 'write').mockImplementation(capture);
    vi.stubEnv('NODE_ENV', 'production');
    const mainBase = base;
    // Tắt worker chính để mã chắc chắn đi qua tiến trình production.
    await worker.close();
    const production = await start(new ConsoleLogger());
    try {
      base = production.base;
      mailbox.failures = 1;
      otp.next = '804713';
      const response = await post('register', form('d19-p@example.com'));
      const { registrationId } = registrationSchema.parse(response.body);
      await waitForMails(1, 20_000);
      const verified = await post('verify-otp', { registrationId, code: '804713' });
      expect(verified.status).toBe(200);
      expect(refreshCookie(verified)).toMatch(/; Secure/i);

      const { WorkerModule } = await import('../src/worker.module.js');
      await expect(Test.createTestingModule({ imports: [WorkerModule] }).compile()).rejects.toThrow('Resend');
    } finally {
      base = mainBase;
      vi.unstubAllEnvs();
      await production.app.close();
      worker = production.worker;
      vi.restoreAllMocks();
    }
    const log = written.join('');
    expect(log).toContain('Không gửi được mã');
    expect(log).not.toContain('804713');
    expect(log).not.toContain(PASSWORD);
  }, 40_000);

  it('D20 US-101: cookie hợp lệ trả access token mới; thiếu, sai, hết hạn hoặc bị thu hồi trả 401', async () => {
    const cookie = cookiePair(await signUp('d20@example.com'));
    const response = await post('refresh', {}, cookie);
    expect(response.status).toBe(200);
    expect(authSessionSchema.strict().parse(response.body).user.email).toBe('d20@example.com');

    const missing = await post('refresh');
    expect(missing.status).toBe(401);
    expect(errorOf(missing).code).toBe('UNAUTHENTICATED');
    expect((await post('refresh', {}, 'thchi_refresh=khong-dung')).status).toBe(401);

    clock.offset = 30 * 24 * 60 * MINUTE + SECOND;
    expect((await post('refresh', {}, cookie)).status).toBe(401);
    clock.offset = 0;
    expect((await post('refresh', {}, cookie)).status).toBe(200);

    await prisma.authSession.updateMany({ data: { revokedAt: new Date() } });
    expect((await post('refresh', {}, cookie)).status).toBe(401);
  });

  it('US-101: body quá lớn trả 413 theo định dạng lỗi chung', async () => {
    const response = await post('register', form('lon@example.com', { password: 'a'.repeat(200_000) }));
    expect(response.status).toBe(413);
    expect(errorOf(response).code).toBe('BAD_REQUEST');
  });

  it('US-101: lỗi JSON và đường dẫn lạ cũng theo định dạng lỗi chung', async () => {
    const broken = await fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    expect(broken.status).toBe(400);
    expect(errorOf({ body: await broken.json() }).code).toBe('BAD_REQUEST');
    expect(errorOf(await post('khong-co')).code).toBe('NOT_FOUND');
  });
});
