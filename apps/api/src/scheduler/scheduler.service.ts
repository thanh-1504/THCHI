import { Injectable } from '@nestjs/common';
import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';

export const FSRS_VERSION = 'FSRS-6';
export const MAX_INTERVAL_DAYS = 180;

const DAY_MS = 86_400_000;
/** Độ bền trí nhớ tối thiểu (ngày) của cấp 2, 3, 4, 5. */
const LEVEL_THRESHOLDS = [7, 30, 90, 180] as const;

export type Level = 1 | 2 | 3 | 4 | 5;

export interface ReviewResult {
  card: Card;
  intervalDays: number;
  level: Level;
}

export function levelFromStability(stability: number): Level {
  return (1 + LEVEL_THRESHOLDS.filter((threshold) => stability >= threshold).length) as Level;
}

/** Nơi duy nhất gọi ts-fsrs (BR-04, BR-05). */
@Injectable()
export class SchedulerService {
  // Danh sách bước rỗng để mọi khoảng cách tính theo ngày. Không dùng
  // enable_short_term: false, vì chế độ đó cho lịch khác (3, 14, 57 thay vì 2, 11, 46).
  private readonly fsrs = fsrs({
    request_retention: 0.9,
    maximum_interval: MAX_INTERVAL_DAYS,
    enable_fuzz: false,
    enable_short_term: true,
    learning_steps: [],
    relearning_steps: [],
  });

  /** Kết quả lần đầu của một từ trong phiên học. */
  start(isCorrect: boolean, at: Date): ReviewResult {
    return this.review(createEmptyCard(at), isCorrect, at);
  }

  /** Kết quả lần đầu của một từ đến hạn trong phiên ôn. */
  review(previous: Card, isCorrect: boolean, at: Date): ReviewResult {
    const { card } = this.fsrs.next(previous, at, isCorrect ? Rating.Good : Rating.Again);
    // Thư viện có thể trả 181 ngày do luôn xếp Good sau Hard, nên phải chặn trần.
    const days = Math.round((card.due.getTime() - at.getTime()) / DAY_MS);
    const intervalDays = Math.min(MAX_INTERVAL_DAYS, Math.max(1, days));
    return {
      card: { ...card, scheduled_days: intervalDays, due: new Date(at.getTime() + intervalDays * DAY_MS) },
      intervalDays,
      level: levelFromStability(card.stability),
    };
  }
}
