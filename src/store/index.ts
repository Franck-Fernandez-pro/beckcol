import Storage from 'expo-sqlite/kv-store';
import type { StateStorage } from 'zustand/middleware';

import { SEED_ENTRIES } from '@/domain/fixtures';

import { createEntryStore, seedIfEmpty } from './entry-store';

const kvStorage: StateStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => Storage.setItemSync(key, value),
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};

export const useEntryStore = createEntryStore(kvStorage);

// __DEV__ vaut false en release : le seed ne peut jamais y être actif.
if (__DEV__ && process.env.EXPO_PUBLIC_SEED === '1') {
  seedIfEmpty(useEntryStore, SEED_ENTRIES);
}
