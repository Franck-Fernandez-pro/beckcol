const { transform, transformIgnorePatterns } = require('jest-expo/jest-preset');

// Paquets publiés en ESM à faire passer par Babel, en plus de ceux du preset jest-expo.
const ESM_PACKAGES = ['lucide-react-native', 'uniwind', '@rn-primitives'];

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  transform: {
    // lucide-react-native ne publie que des .mjs : même transformation Babel que le preset.
    '\\.mjs$': transform['\\.[jt]sx?$'],
  },
  transformIgnorePatterns: transformIgnorePatterns.map((pattern) =>
    pattern.startsWith('/node_modules/(?!(')
      ? pattern.replace('/node_modules/(?!(', `/node_modules/(?!(${ESM_PACKAGES.join('|')}|`)
      : pattern
  ),
  // Reanimated et Worklets chargent leur implémentation web en test, sans module natif.
  resolver: 'react-native-reanimated/jest/resolver',
  setupFiles: ['react-native-gesture-handler/jestSetup.js', '<rootDir>/jest/setup.js'],
  moduleNameMapper: {
    // global.css est compilé par Uniwind dans Metro ; Jest l'ignore.
    '\\.css$': '<rootDir>/jest/style-mock.js',
  },
  testPathIgnorePatterns: ['/node_modules/', '/ios/', '/android/', '<rootDir>/.claude/'],
};
