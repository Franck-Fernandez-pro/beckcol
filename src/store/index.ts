import Storage from 'expo-sqlite/kv-store';
import type { StateStorage } from 'zustand/middleware';

import { SEED_ENTRIES } from '@/domain/fixtures';

import { createEntryStore, seedIfEmpty } from './entry-store';

// kv-store est synchrone : le store est hydraté dès sa création, avant le premier rendu.
const kvStorage: StateStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => Storage.setItemSync(key, value),
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};

export const useEntryStore = createEntryStore(kvStorage);

// Données d'exemple pour comparer le rendu aux captures. `process.env.EXPO_PUBLIC_*` est
// remplacé à la compilation, et `__DEV__` vaut false en production : jamais actif en release.
if (__DEV__ && process.env.EXPO_PUBLIC_SEED === '1') {
  seedIfEmpty(useEntryStore, SEED_ENTRIES);
}
