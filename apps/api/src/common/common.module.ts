import { Global, Module } from '@nestjs/common';
import { loadEnv } from '../config/env.js';
import { Clock } from './clock.js';
import { ENV } from '../config/env.token.js';
import { HashService } from './hash.service.js';

@Global()
@Module({
  providers: [{ provide: ENV, useFactory: loadEnv }, Clock, HashService],
  exports: [ENV, Clock, HashService],
})
export class CommonModule {}
