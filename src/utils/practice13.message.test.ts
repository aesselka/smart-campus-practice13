// Practice #13 — review fix for PR #3: the limit text is derived from the constant, not hard-coded.
import { describe, it, expect } from 'vitest';
import { durationTooLongMessage } from '@/utils/contract';
import { MAX_DURATION_MINUTES } from '@/utils/availability';

describe('durationTooLongMessage (review comment by @beq-sus)', () => {
  it('uses MAX_DURATION_MINUTES by default (120 → "2 hours")', () => {
    expect(MAX_DURATION_MINUTES).toBe(120);
    expect(durationTooLongMessage(121)).toBe(
      'Duration is too long: you entered 121 minutes, but the maximum is 120 minutes (2 hours). Choose 120 minutes or less.'
    );
  });

  it('stays consistent if the limit changes', () => {
    expect(durationTooLongMessage(61, 60)).toContain('maximum is 60 minutes (1 hour). Choose 60 minutes or less.');
    expect(durationTooLongMessage(91, 90)).toContain('maximum is 90 minutes. Choose 90 minutes or less.');
    expect(durationTooLongMessage(181, 180)).toContain('maximum is 180 minutes (3 hours).');
  });
});
