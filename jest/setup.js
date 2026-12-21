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

// expo-router/testing-library charge ce mock, dont les valeurs partagées n'ont pas les écouteurs qu'appelle Gesture Handler v3.
jest.mock('react-native-reanimated/mock', () => {
  const Reanimated = jest.requireActual('react-native-reanimated/mock');
  const listeners = { addListener: () => {}, removeListener: () => {} };
  return {
    ...Reanimated,
    useSharedValue: (init) =>
      new Proxy(Reanimated.useSharedValue(init), {
        get: (target, prop) => (prop in listeners ? listeners[prop] : target[prop]),
      }),
  };
});

// Gesture Handler réclame le runtime UI de Worklets au chargement ; l'implémentation web de Jest ne l'a pas.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));
