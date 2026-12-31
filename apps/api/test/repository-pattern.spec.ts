import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..', 'src');

// Chỉ repository và thư mục prisma/ được chạm vào Prisma.
const mayQuery = (file: string) => file.endsWith('.repository.ts') || /^(prisma|generated)\//.test(file);

const FORBIDDEN = [
  { rule: 'import PrismaService hoặc Prisma client', pattern: /from\s+['"][^'"]*(prisma\.service|generated\/prisma|@prisma\/)[^'"]*['"]/ },
  { rule: 'truy vấn bằng tx', pattern: /\btx\s*\??\.\s*[$\w]/ },
  { rule: 'truy vấn bằng prisma', pattern: /(?<!\/)\bprisma\s*\??\.\s*[$\w]+\s*[.(`]/ },
];
const violations = (code: string) => FORBIDDEN.filter(({ pattern }) => pattern.test(code)).map(({ rule }) => rule);

describe('Thiết kế kỹ thuật mục 2: chỉ repository truy vấn database', () => {
  const files = readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /(?<!\.spec)\.ts$/.test(entry.name))
    .map((entry) => relative(SRC, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .filter((file) => !mayQuery(file));

  it('service, worker và controller không gọi Prisma trực tiếp', () => {
    expect(files).toContain('auth/registration.service.ts');
    const found = files
      .map((file) => ({ file, rules: violations(readFileSync(join(SRC, file), 'utf8')) }))
      .filter(({ rules }) => rules.length > 0);
    expect(found).toEqual([]);
  });

  it.each([
    "import { PrismaService } from '../prisma/prisma.service.js';",
    "import type { User } from '../generated/prisma/client.js';",
    'await tx.user.create({ data });',
    'await tx.$executeRaw`SELECT 1`;',
    'await this.prisma.user.findMany();',
    'await this.prisma.$transaction(work);',
  ])('phát hiện được vi phạm: %s', (code) => expect(violations(code)).not.toEqual([]));

  it('cho phép service truyền tx cho repository', () => {
    const code = "import { PrismaModule } from './prisma/prisma.module.js';\nimport { TransactionRunner } from '../prisma/transaction-runner.js';\nthis.transactions.run((tx) => this.users.create(tx, data));";
    expect(violations(code)).toEqual([]);
  });
});
