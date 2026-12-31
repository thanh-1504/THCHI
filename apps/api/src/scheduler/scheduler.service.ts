import { Injectable } from '@nestjs/common';
import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import type { Level, ReviewResult } from './scheduler.types.js';

export const FSRS_VERSION = 'FSRS-6';
export const MAX_INTERVAL_DAYS = 180;

const DAY_MS = 86_400_000;
const LEVEL_THRESHOLDS = [7, 30, 90, 180] as const;

export function levelFromStability(stability: number): Level {
  return (1 + LEVEL_THRESHOLDS.filter((threshold) => stability >= threshold).length) as Level;
}

@Injectable()
export class SchedulerService {
  private readonly fsrs = fsrs({
    request_retention: 0.9,
    maximum_interval: MAX_INTERVAL_DAYS,
    enable_fuzz: false,
    enable_short_term: true,
    learning_steps: [],
    relearning_steps: [],
  });

  start(isCorrect: boolean, at: Date): ReviewResult {
    return this.review(createEmptyCard(at), isCorrect, at);
  }

  review(previous: Card, isCorrect: boolean, at: Date): ReviewResult {
    const { card } = this.fsrs.next(previous, at, isCorrect ? Rating.Good : Rating.Again);
    const days = Math.round((card.due.getTime() - at.getTime()) / DAY_MS);
    const intervalDays = Math.min(MAX_INTERVAL_DAYS, Math.max(1, days));
    return {
      card: { ...card, scheduled_days: intervalDays, due: new Date(at.getTime() + intervalDays * DAY_MS) },
      intervalDays,
      level: levelFromStability(card.stability),
    };
  }
}
