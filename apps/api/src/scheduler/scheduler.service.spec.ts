import { describe, expect, it } from 'vitest';
import { levelFromStability, SchedulerService, type ReviewResult } from './scheduler.service.js';

const service = new SchedulerService();

/** Mô phỏng người học luôn ôn đúng ngày hẹn. */
function simulate(answers: boolean[]): ReviewResult[] {
  const results: ReviewResult[] = [];
  let at = new Date('2026-01-01T02:15:00Z');
  for (const isCorrect of answers) {
    const last = results.at(-1);
    const result = last ? service.review(last.card, isCorrect, at) : service.start(isCorrect, at);
    results.push(result);
    at = result.card.due;
  }
  return results;
}

describe('SchedulerService', () => {
  it.each([
    { name: 'luôn đúng', answers: [true, true, true, true, true], days: [2, 11, 46, 163, 180], levels: [1, 2, 3, 4, 5] },
    { name: 'sai lần đầu', answers: [false, true, true, true, true], days: [1, 2, 6, 17, 44], levels: [1, 1, 1, 2, 3] },
    { name: 'đúng 3 lần rồi sai', answers: [true, true, true, false, true, true], days: [2, 11, 46, 3, 8, 19], levels: [1, 2, 3, 1, 2, 2] },
  ])('US-403: $name', ({ answers, days, levels }) => {
    const results = simulate(answers);
    expect(results.map((r) => r.intervalDays)).toEqual(days);
    expect(results.map((r) => r.level)).toEqual(levels);
  });

  it('không bao giờ vượt 180 ngày', () => {
    const results = simulate(Array<boolean>(12).fill(true));
    expect(Math.max(...results.map((r) => r.intervalDays))).toBe(180);
  });

  it('giữ nguyên giờ trong ngày của lần trả lời', () => {
    const at = new Date('2026-01-01T02:15:00Z');
    expect(service.start(true, at).card.due.toISOString()).toBe('2026-01-03T02:15:00.000Z');
  });

  it('tiếp tục đúng lịch khi thẻ được lưu và đọc lại dạng JSON', () => {
    const at = new Date('2026-01-01T02:15:00Z');
    const { card } = service.start(true, at);
    const restored = JSON.parse(JSON.stringify(card)) as typeof card;
    expect(service.review(restored, true, card.due).intervalDays).toBe(11);
  });

  it.each([[6.99, 1], [7, 2], [29.99, 2], [30, 3], [90, 4], [179.99, 4], [180, 5]])(
    'độ bền %s ngày là cấp %s',
    (stability, level) => expect(levelFromStability(stability)).toBe(level),
  );
});
