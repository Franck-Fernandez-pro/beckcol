// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

// Chaînes de l'interface et classes : littéraux, gabarits et texte JSX.
const inStrings = (regex) =>
  [
    `Literal[value=${regex}]`,
    `TemplateElement[value.raw=${regex}]`,
    `JSXText[value=${regex}]`,
  ].join(', ');

const TOKEN_HINT = 'utiliser un token de global.css (bg-background, text-foreground…)';

// Règles mécaniques de design/DESIGN.md (couleurs, Dynamic Type, vocabulaire).
const designRules = [
  {
    selector: inStrings(String.raw`/#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/`),
    message: `Couleur en dur : ${TOKEN_HINT}.`,
  },
  {
    selector: inStrings(String.raw`/\b(?:rgba?|hsla?|hwb|oklch|oklab)\(/`),
    message: `Couleur en dur : ${TOKEN_HINT}.`,
  },
  {
    selector: inStrings(
      String.raw`/(?<![\w-])(?:bg|text|border(?:-[trblxyse])?|ring|fill|stroke|shadow|outline|decoration|divide|placeholder|caret|accent)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?!\w)/`
    ),
    message: `Couleur de la palette Tailwind : ${TOKEN_HINT}.`,
  },
  {
    selector: inStrings(String.raw`/(?<![\w-])dark:/`),
    message: 'Variante dark: : les tokens de global.css basculent déjà en sombre.',
  },
  {
    selector: inStrings(String.raw`/(?<![\w-])text-primary(?![\w-])/`),
    message: 'Texte d’accent sur le fond : text-primary-text (text-primary manque de contraste).',
  },
  {
    selector: [
      'JSXAttribute[name.name=/[Cc]olor$/] > Literal[value!="transparent"]',
      'JSXAttribute[name.name=/[Cc]olor$/] > JSXExpressionContainer > Literal[value!="transparent"]',
      'Property[key.name=/[Cc]olor$/] > Literal.value[value!="transparent"]',
    ].join(', '),
    message: 'Couleur en dur : className avec un token, ou useCSSVariable.',
  },
  {
    selector: 'Property[key.name=/[Rr]adius$/] > Literal',
    message: 'Rayon en dur : classe rounded-* (tokens --radius-* de global.css).',
  },
  {
    selector:
      'JSXAttribute[name.name="allowFontScaling"] > JSXExpressionContainer > Literal[raw="false"]',
    message: 'Dynamic Type : le texte suit la taille choisie dans les réglages.',
  },
  {
    selector:
      'NewExpression[callee.property.name="DateTimeFormat"] > ObjectExpression:has(Property[key.name=/^(weekday|day|month|year)$/]):has(Property[key.name=/^(hour|minute)$/])',
    message:
      'Date et heure dans un même format : le séparateur diffère entre Node (tests) et Hermes (iPhone). Formate-les séparément.',
  },
  {
    selector: inStrings(String.raw`/\b[Ff]iches?\b/`),
    message: 'Vocabulaire DESIGN.md : « entrée ».',
  },
  {
    selector: inStrings(String.raw`/\b[Ss]cores?\b/`),
    message: 'Vocabulaire DESIGN.md : « intensité ».',
  },
  {
    selector: inStrings(String.raw`/[Pp]ensées? alternatives?/`),
    message: 'Vocabulaire DESIGN.md : « pensée réaliste ».',
  },
  {
    selector: inStrings(String.raw`/\b[Ee]nregistrer\b/`),
    message: 'Sauvegarde automatique de chaque champ : aucun bouton « Enregistrer ».',
  },
];

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', ...designRules] },
  },
  {
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['TextInput'],
              allowTypeImports: true,
              message: 'Champ de saisie : Input ou Textarea de @/components/ui.',
            },
          ],
        },
      ],
    },
  },
  {
    ignores: [
      '.claude/*',
      '.expo/*',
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
