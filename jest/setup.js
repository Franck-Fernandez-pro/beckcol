/* global jest */
// global.css est absent en test : Uniwind ne trouve aucune classe et avertit à chaque rendu.
const warn = console.warn;
console.warn = (message, ...rest) => {
  if (typeof message === 'string' && message.startsWith('Uniwind - ')) return;
  warn(message, ...rest);
};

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

// Gesture Handler réclame le runtime UI de Worklets au chargement ; l'implémentation web de Jest ne l'a pas.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));
