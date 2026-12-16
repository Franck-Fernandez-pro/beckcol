// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    ignores: [
      'android/*',
      'coverage/*',
      'design/*',
      'dist/*',
      'expo-env.d.ts',
      'ios/*',
      'uniwind-types.d.ts',
    ],
  },
]);
