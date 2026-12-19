import { completeEntry } from './entry';
import { completedEntry, draftEntry } from './fixtures';

const now = '2026-12-19T10:00:00.000Z';

describe('completeEntry', () => {
  it('pose completedAt sur un brouillon', () => {
    expect(completeEntry(draftEntry, now)).toEqual({ ...draftEntry, completedAt: now });
  });

  it('garde le premier completedAt quand on termine à nouveau', () => {
    expect(completeEntry(completedEntry, now).completedAt).toBe('2026-12-14T20:00:00.000Z');
  });
});
