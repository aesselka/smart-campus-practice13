import { describe, it, expect } from 'vitest';
import { ROOM } from '@/data';
import { CONTRACT_NOW } from '@/contractCases';
import { checkRequest } from '@/utils/contract';

// Issue #2: regression tests for the 0 / 120 / 121-minute duration boundaries (AC2, AC5, AC6).
const run = (start: string, duration: string | number, blocked = false, now = CONTRACT_NOW) =>
  checkRequest(ROOM, { start, duration, blocked, now, bookings: ROOM.bookings });

describe('Practice #13: duration boundaries 0 / 120 / 121', () => {
  it('0 minutes is rejected as INVALID_DURATION with the "greater than 0" message', () => {
    const r = run('11:00', '0');
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe('INVALID_DURATION');
    expect(r.message).toContain('greater than 0');
  });

  it('120 minutes (the limit) is accepted in a free slot', () => {
    const r = run('14:00', '120');
    expect(r.available).toBe(true);
    expect(r.reasonCode).toBe('AVAILABLE');
  });

  it('121 minutes is rejected as INVALID_DURATION and flagged as a validation error', () => {
    const r = run('11:00', '121');
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe('INVALID_DURATION');
    expect(r.validationError).toBe(true);
  });

  it('121-minute message shows the value the user entered', () => {
    expect(run('11:00', '121').message).toContain('you entered 121 minutes');
  });

  it('121-minute message shows the 120-minute limit and what to do', () => {
    const msg = run('11:00', '121').message;
    expect(msg).toContain('maximum is 120 minutes');
    expect(msg).toContain('Choose 120 minutes or less');
  });

  it('180 minutes is rejected through checkRequest with the entered value in the message', () => {
    const r = run('11:00', '180');
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe('INVALID_DURATION');
    expect(r.message).toContain('you entered 180 minutes');
  });

  it('0 and 121 give different messages', () => {
    expect(run('11:00', '0').message).not.toBe(run('11:00', '121').message);
  });

  it('121 minutes is a validation error even when the room is blocked', () => {
    expect(run('11:00', '121', true).reasonCode).toBe('INVALID_DURATION');
  });

  it('overlap is still detected after the change (AC3)', () => {
    const r = run('09:30', '30');
    expect(r.reasonCode).toBe('OVERLAP');
    expect(r.message).toContain('Algorithms Lecture');
  });

  it('a blocked room with a valid duration is still unavailable (AC4)', () => {
    expect(run('14:00', '120', true).reasonCode).toBe('ROOM_BLOCKED');
  });

  it('adjacent interval 14:00–16:00 touching both neighbours is available', () => {
    const r = run('14:00', '120');
    expect(r.reasonCode).toBe('AVAILABLE');
    expect(r.start).toBe(14 * 60);
    expect(r.end).toBe(16 * 60);
  });

  it('booking data is unchanged after checking 0, 120 and 121 (AC5)', () => {
    const before = JSON.stringify(ROOM);
    for (const d of ['0', '120', '121']) run('14:00', d);
    expect(JSON.stringify(ROOM)).toBe(before);
  });
});
