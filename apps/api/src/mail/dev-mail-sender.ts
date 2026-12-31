import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import { type Mail, MailSender } from './mail-sender.js';

const FOLDER = '.dev-mail';

// Chỉ dùng ở dev: ghi email, gồm cả mã OTP, ra log và file.
@Injectable()
export class DevMailSender extends MailSender {
  private readonly logger = new Logger(DevMailSender.name);

  async send({ to, subject, text }: Mail): Promise<void> {
    const content = `To: ${to}\nSubject: ${subject}\n\n${text}\n`;
    const name = `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}.txt`;
    await mkdir(FOLDER, { recursive: true });
    await writeFile(join(FOLDER, name), content);
    this.logger.log(`Email đã ghi vào ${FOLDER}/${name}\n${content}`);
  }
}
