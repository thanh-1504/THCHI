import type { Card } from 'ts-fsrs';

export type Level = 1 | 2 | 3 | 4 | 5;

export interface ReviewResult {
  card: Card;
  intervalDays: number;
  level: Level;
}
