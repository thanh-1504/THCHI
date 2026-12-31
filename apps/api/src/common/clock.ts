import { Injectable } from '@nestjs/common';

// Mọi mốc thời gian nghiệp vụ lấy từ đây, để test chỉnh được giờ.
@Injectable()
export class Clock {
  now(): Date {
    return new Date();
  }
}
