import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// NestJS cần metadata của decorator, nên biên dịch bằng SWC khi chạy test.
export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
      jsc: {
        parser: { syntax: 'typescript', decorators: true },
        transform: { legacyDecorator: true, decoratorMetadata: true },
      },
    }),
  ],
  test: { include: ['src/**/*.spec.ts', 'test/**/*.spec.ts'] },
});
