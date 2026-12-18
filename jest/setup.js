/* global jest */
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

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default
);
