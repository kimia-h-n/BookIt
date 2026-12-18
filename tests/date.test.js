import { describe, it, expect } from 'vitest';
import { toISODate, addDays, isValidISODate, isPast } from '../src/utils/date';

describe('date utils', () => {
  it('formats a date as YYYY-MM-DD with zero padding', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('adds days across a month boundary without mutating the input', () => {
    const start = new Date(2026, 0, 30);
    expect(toISODate(addDays(start, 3))).toBe('2026-02-02');
    expect(toISODate(start)).toBe('2026-01-30');
  });

  it('accepts real dates and rejects malformed or impossible ones', () => {
    expect(isValidISODate('2026-12-18')).toBe(true);
    expect(isValidISODate('2026-02-30')).toBe(false); // no such day
    expect(isValidISODate('2026-2-3')).toBe(false);   // wrong format
    expect(isValidISODate('nope')).toBe(false);
    expect(isValidISODate(undefined)).toBe(false);
  });

  it('tells past times from future ones', () => {
    expect(isPast('2000-01-01', '09:00')).toBe(true);
    expect(isPast('2999-01-01', '09:00')).toBe(false);
  });
});
