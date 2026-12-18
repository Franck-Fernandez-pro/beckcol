import { entrySchema } from './schema';
import { completedEntry, draftEntry, SEED_ENTRIES } from './fixtures';

describe('entrySchema', () => {
  it.each(SEED_ENTRIES)('accepte l’entrée d’exemple $id', (entry) => {
    expect(entrySchema.safeParse(entry).success).toBe(true);
  });

  it('accepte des tableaux vides et l’absence de title, questioning, before, after', () => {
    const entry = {
      ...draftEntry,
      title: undefined,
      automaticThoughts: [],
      emotions: [{ id: 'e', label: 'Peur' }],
    };
    expect(entrySchema.safeParse(entry).success).toBe(true);
  });

  it.each([-1, 11, 2.5])('refuse une intensité de %s', (before) => {
    const entry = { ...draftEntry, emotions: [{ id: 'e', label: 'Peur', before }] };
    expect(entrySchema.safeParse(entry).success).toBe(false);
  });

  it('refuse une intensité après hors bornes', () => {
    const entry = { ...draftEntry, emotions: [{ id: 'e', label: 'Peur', after: 11 }] };
    expect(entrySchema.safeParse(entry).success).toBe(false);
  });

  it.each([0, 50, 100])('accepte une conviction de %s', (belief) => {
    const entry = { ...draftEntry, automaticThoughts: [{ id: 't', text: 'x', belief }] };
    expect(entrySchema.safeParse(entry).success).toBe(true);
  });

  it.each([-5, 101])('refuse une conviction de %s', (belief) => {
    const entry = { ...completedEntry, realisticThoughts: [{ id: 't', text: 'x', belief }] };
    expect(entrySchema.safeParse(entry).success).toBe(false);
  });

  it('refuse une entrée sans situation ni id', () => {
    const { situation: _s, ...noSituation } = draftEntry;
    expect(entrySchema.safeParse(noSituation).success).toBe(false);
    expect(entrySchema.safeParse({ ...draftEntry, id: undefined }).success).toBe(false);
  });
});
