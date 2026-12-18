import { groupEntries } from './group-entries';
import { completedEntry, completedShortEntry, draftEntry } from './fixtures';

describe('groupEntries', () => {
  it('sépare brouillons et terminées, triés par date de situation décroissante', () => {
    const { drafts, completed } = groupEntries([completedShortEntry, draftEntry, completedEntry]);
    expect(drafts.map((e) => e.id)).toEqual([draftEntry.id]);
    expect(completed.map((e) => e.id)).toEqual([completedEntry.id, completedShortEntry.id]);
  });

  it('ne modifie pas le tableau d’origine', () => {
    const entries = [completedShortEntry, completedEntry];
    groupEntries(entries);
    expect(entries[0]).toBe(completedShortEntry);
  });
});
