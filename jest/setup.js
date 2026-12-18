/* global jest */
// kv-store repose sur du natif : en test, un Map en mémoire, vidé par resetKv() entre deux tests.
const mockKv = new Map();

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (key) => mockKv.get(key) ?? null,
    setItemSync: (key, value) => {
      mockKv.set(key, value);
    },
    removeItemSync: (key) => mockKv.delete(key),
  },
}));

// Insets nuls et fournisseur factice : les écrans lisent les safe areas sans SafeAreaProvider.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default
);
