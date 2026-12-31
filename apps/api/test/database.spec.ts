import { existsSync } from 'node:fs';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

if (existsSync('.env')) process.loadEnvFile('.env');
const url = process.env.TEST_DATABASE_URL;

// Chỉ chạy khi có database test riêng, để không đụng dữ liệu dev.
describe.skipIf(!url)('API với PostgreSQL thật', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /health báo cơ sở dữ liệu đang chạy', async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok', database: 'up' });
  });

  it('ghi, đọc và xóa được một khóa học', async () => {
    const { PrismaService } = await import('../src/prisma/prisma.service.js');
    const prisma = app.get(PrismaService);
    const created = await prisma.course.create({ data: { title: 'Tiếng Anh cơ bản' } });
    try {
      const found = await prisma.course.findUniqueOrThrow({ where: { id: created.id } });
      expect(found).toMatchObject({ title: 'Tiếng Anh cơ bản', tier: 'FREE', status: 'DRAFT' });
    } finally {
      await prisma.course.delete({ where: { id: created.id } });
    }
    expect(await prisma.course.findUnique({ where: { id: created.id } })).toBeNull();
  });
});
