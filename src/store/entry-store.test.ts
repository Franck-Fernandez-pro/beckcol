import type { StateStorage } from 'zustand/middleware';

import { completedEntry, completedShortEntry, draftEntry, SEED_ENTRIES } from '@/domain/fixtures';

import {
  createEntryStore,
  migrateEntryState,
  seedIfEmpty,
  selectEntryById,
  STORE_VERSION,
  type EntryInput,
} from './entry-store';

function memoryStorage(initial: Record<string, string> = {}): StateStorage & {
  data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

const input = (entry: typeof draftEntry): EntryInput => {
  const { createdAt: _c, updatedAt: _u, completedAt: _d, ...rest } = entry;
  return rest;
};

describe('upsertEntry', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-18T10:00:00.000Z'));
  });
  afterEach(() => jest.useRealTimers());

  it('pose createdAt et updatedAt à la première écriture', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));

    const saved = selectEntryById(draftEntry.id)(store.getState());
    expect(saved?.createdAt).toBe('2026-12-18T10:00:00.000Z');
    expect(saved?.updatedAt).toBe('2026-12-18T10:00:00.000Z');
  });

  it('conserve createdAt et met à jour updatedAt ensuite', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));
    jest.setSystemTime(new Date('2026-12-18T10:05:00.000Z'));
    store.getState().upsertEntry({ ...input(draftEntry), situation: 'Modifiée' });

    const saved = selectEntryById(draftEntry.id)(store.getState());
    expect(store.getState().entries).toHaveLength(1);
    expect(saved?.situation).toBe('Modifiée');
    expect(saved?.createdAt).toBe('2026-12-18T10:00:00.000Z');
    expect(saved?.updatedAt).toBe('2026-12-18T10:05:00.000Z');
  });

  it('conserve le completedAt existant à chaque écriture (ADR 0003)', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));
    store.getState().completeEntry(draftEntry.id);
    jest.setSystemTime(new Date('2026-12-18T10:05:00.000Z'));
    store.getState().upsertEntry({ ...input(draftEntry), situation: 'Modifiée' });

    const saved = selectEntryById(draftEntry.id)(store.getState());
    expect(saved?.situation).toBe('Modifiée');
    expect(saved?.completedAt).toBe('2026-12-18T10:00:00.000Z');
  });
});

describe('completeEntry', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-18T10:00:00.000Z'));
  });
  afterEach(() => jest.useRealTimers());

  it('pose completedAt sur un brouillon, sans toucher aux autres entrées', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));
    store.getState().upsertEntry(input(completedShortEntry));

    store.getState().completeEntry(draftEntry.id);

    expect(selectEntryById(draftEntry.id)(store.getState())?.completedAt).toBe(
      '2026-12-18T10:00:00.000Z'
    );
    expect(selectEntryById(completedShortEntry.id)(store.getState())?.completedAt).toBeUndefined();
  });

  it('garde le premier completedAt quand on termine à nouveau', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));
    store.getState().completeEntry(draftEntry.id);
    jest.setSystemTime(new Date('2026-12-19T08:00:00.000Z'));

    store.getState().completeEntry(draftEntry.id);

    expect(selectEntryById(draftEntry.id)(store.getState())?.completedAt).toBe(
      '2026-12-18T10:00:00.000Z'
    );
  });

  it('ne crée rien pour un id inconnu', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));

    store.getState().completeEntry('inconnu');

    expect(store.getState().entries.map((e) => e.id)).toEqual([draftEntry.id]);
  });
});

describe('deleteEntry', () => {
  it.each([
    ['un brouillon', draftEntry, completedEntry],
    ['une entrée terminée', completedEntry, draftEntry],
  ])('retire %s et seulement elle', (_label, deleted, kept) => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));
    store.getState().upsertEntry(input(completedEntry));

    store.getState().deleteEntry(deleted.id);

    expect(store.getState().entries.map((e) => e.id)).toEqual([kept.id]);
    expect(selectEntryById(deleted.id)(store.getState())).toBeUndefined();
  });

  it('persiste la suppression : l’entrée a disparu au redémarrage', () => {
    const storage = memoryStorage();
    const store = createEntryStore(storage);
    store.getState().upsertEntry(input(draftEntry));
    store.getState().upsertEntry(input(completedEntry));

    store.getState().deleteEntry(draftEntry.id);

    const reloaded = createEntryStore(storage);
    expect(reloaded.getState().entries.map((e) => e.id)).toEqual([completedEntry.id]);
  });

  it('ne change rien pour un id inconnu', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));

    store.getState().deleteEntry('inconnu');

    expect(store.getState().entries.map((e) => e.id)).toEqual([draftEntry.id]);
  });
});

describe('persistance', () => {
  it('retrouve les entrées dans un nouveau store sur le même stockage', () => {
    const storage = memoryStorage();
    createEntryStore(storage).getState().upsertEntry(input(draftEntry));

    const reloaded = createEntryStore(storage);
    expect(reloaded.persist.hasHydrated()).toBe(true);
    expect(reloaded.getState().entries.map((e) => e.id)).toEqual([draftEntry.id]);
  });

  it('ne persiste que les entrées, avec la version courante', () => {
    const storage = memoryStorage();
    createEntryStore(storage).getState().upsertEntry(input(draftEntry));

    const [raw] = Object.values(storage.data);
    const saved = JSON.parse(raw ?? '{}');
    expect(saved.version).toBe(STORE_VERSION);
    expect(Object.keys(saved.state)).toEqual(['entries']);
  });
});

describe('migrateEntryState', () => {
  it('laisse intact l’état de la version 1', () => {
    const state = { entries: [draftEntry] };
    expect(migrateEntryState(state, 1)).toEqual(state);
  });
});

describe('seedIfEmpty', () => {
  it('charge les entrées d’exemple dans un store vide', () => {
    const store = createEntryStore(memoryStorage());
    seedIfEmpty(store, SEED_ENTRIES);
    expect(store.getState().entries).toHaveLength(3);
  });

  it('ne touche jamais un store qui contient déjà des entrées', () => {
    const store = createEntryStore(memoryStorage());
    store.getState().upsertEntry(input(draftEntry));
    seedIfEmpty(store, SEED_ENTRIES);
    expect(store.getState().entries.map((e) => e.id)).toEqual([draftEntry.id]);
  });

  it('attend la fin de l’hydratation avant de décider', () => {
    const storage = memoryStorage();
    createEntryStore(storage).getState().upsertEntry(input(draftEntry));
    const reloaded = createEntryStore(storage);
    seedIfEmpty(reloaded, SEED_ENTRIES);
    expect(reloaded.getState().entries).toHaveLength(1);
  });
});
