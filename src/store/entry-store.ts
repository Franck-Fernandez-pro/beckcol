import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { markCompleted, type Entry } from '@/domain/entry';

export const STORE_VERSION = 1;
export const STORE_KEY = 'beckcol-entries';

type EntryState = { entries: Entry[] };

export type EntryInput = Omit<Entry, 'createdAt' | 'updatedAt'>;

type EntryActions = {
  upsertEntry: (input: EntryInput) => void;
  deleteEntry: (id: string) => void;
  completeEntry: (id: string) => void;
};

export type EntryStore = UseBoundStore<
  StoreApi<EntryState & EntryActions> & {
    persist: {
      hasHydrated: () => boolean;
      onFinishHydration: (fn: (state: EntryState & EntryActions) => void) => () => void;
    };
  }
>;

export function migrateEntryState(persisted: unknown, _version: number): EntryState {
  return persisted as EntryState;
}

export function createEntryStore(storage: StateStorage): EntryStore {
  return create<EntryState & EntryActions>()(
    persist(
      (set) => ({
        entries: [],
        upsertEntry: (input) =>
          set((state) => {
            const now = new Date().toISOString();
            const existing = state.entries.find((e) => e.id === input.id);
            const entry: Entry = {
              ...input,
              createdAt: existing?.createdAt ?? now,
              updatedAt: now,
              completedAt: existing?.completedAt ?? input.completedAt,
            };
            return {
              entries: existing
                ? state.entries.map((e) => (e.id === input.id ? entry : e))
                : [...state.entries, entry],
            };
          }),
        deleteEntry: (id) =>
          set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),
        completeEntry: (id) =>
          set((state) => {
            const now = new Date().toISOString();
            return {
              entries: state.entries.map((e) => (e.id === id ? markCompleted(e, now) : e)),
            };
          }),
      }),
      {
        name: STORE_KEY,
        version: STORE_VERSION,
        storage: createJSONStorage(() => storage),
        migrate: migrateEntryState,
        partialize: (state) => ({ entries: state.entries }),
      }
    )
  ) as EntryStore;
}

export const selectEntryById = (id: string) => (state: EntryState) =>
  state.entries.find((e) => e.id === id);

export function seedIfEmpty(store: EntryStore, entries: Entry[]): void {
  const seed = () => {
    if (store.getState().entries.length === 0) store.setState({ entries });
  };
  if (store.persist.hasHydrated()) seed();
  else store.persist.onFinishHydration(seed);
}
